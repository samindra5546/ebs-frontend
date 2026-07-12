import React, { useMemo, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';
import {
  notifyError,
  notifySuccess
} from '../../../accounting/utils/customToast';
import { checkForConfirmation } from '../../../accounting/utils/other-text';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
// TODO: this is the sample response the tree-load endpoint will eventually
// return (IsMapped-flagged Chart of Accounts tree) - swap for a live useGET
// once that endpoint is available.
import sampleTreeResponse from './Sample.json';

const ASSET_TYPE_OPTIONS = [
  { label: 'Tangible Asset', value: 'Tangible Asset' },
  { label: 'Intangible Asset', value: 'Intangible Asset' }
];

const nameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

// Sample.json's own accParentId is always null - the hierarchy only exists
// via chartOfAccountTrees nesting, so the parent id has to be carried down
// through recursion rather than read off the node itself.
const flattenTree = (nodes, depth = 0, parentId = null, list = []) => {
  (nodes ?? []).forEach((node) => {
    list.push({ node, depth, parentId });
    if (node.chartOfAccountTrees?.length) {
      flattenTree(node.chartOfAccountTrees, depth + 1, node.id, list);
    }
  });
  return list;
};

const AssetGroupCreate = () => {
  const navigate = useNavigate();
  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.assetGroup;

  const treeData = sampleTreeResponse?.data ?? [];
  const flatRows = useMemo(() => flattenTree(treeData), [treeData]);
  const childIdsByParentId = useMemo(() => {
    const map = new Map();
    flatRows.forEach((row) => {
      if (!row.parentId) return;
      if (!map.has(row.parentId)) map.set(row.parentId, []);
      map.get(row.parentId).push(row.node.id);
    });
    return map;
  }, [flatRows]);

  const { data: glListRes } = useGET(
    `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
    null,
    true
  );

  const glOptions = useMemo(
    () =>
      (glListRes?.data ?? []).map((gl) => ({
        ...gl,
        displayLabel: nameCode(gl.accName, gl.accountNo)
      })),
    [glListRes]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({ defaultValues: {} });

  const collectSubtreeIds = (id) => {
    const ids = [id];
    (childIdsByParentId.get(id) ?? []).forEach((childId) => {
      ids.push(...collectSubtreeIds(childId));
    });
    return ids;
  };

  const [collapsedIds, setCollapsedIds] = useState({});
  const toggleExpand = (id) =>
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  // Single pass over the pre-ordered flatRows: a row is visible only if its
  // parent is visible AND the parent isn't collapsed.
  const visibleRows = useMemo(() => {
    const childrenVisible = new Map();
    return flatRows.filter((row) => {
      const parentAllows =
        row.parentId == null || childrenVisible.get(row.parentId);
      if (!parentAllows) {
        childrenVisible.set(row.node.id, false);
        return false;
      }
      childrenVisible.set(row.node.id, !collapsedIds[row.node.id]);
      return true;
    });
  }, [flatRows, collapsedIds]);

  const [checkedIds, setCheckedIds] = useState({});
  // A "P" row's checkbox cascades to its whole subtree (P and C alike) so a
  // user can select every leaf account under a category in one click. A "C"
  // row only ever toggles itself - only "C" rows carry Type/GL inputs and
  // only "C" rows end up in the submitted payload (see onSubmit).
  const toggleChecked = (row) => {
    const { node } = row;
    if (node.isParent === 'P') {
      const ids = collectSubtreeIds(node.id);
      const willCheck = !checkedIds[node.id];
      setCheckedIds((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = willCheck;
        });
        return next;
      });
    } else {
      setCheckedIds((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
    }
  };

  const onSuccess = (message) => {
    notifySuccess(message || 'Asset groups created successfully');
    navigate(-1);
  };
  const onError = (err) =>
    notifyError(
      err?.response?.data?.message || 'Failed to create asset groups'
    );

  const { mutate: addAssetGroups, isLoading: inProgress } = usePost(
    API.ADD_ASSET_GROUP,
    onSuccess,
    onError
  );

  // Only "C" (leaf) accounts are ever mapped to an Asset Group - a checked
  // "P" row is just a bulk-select convenience over its "C" descendants, it
  // never becomes a submitted record itself.
  const buildAssetGroupNode = (row, formValues) => {
    const { node } = row;
    return {
      parentAssetGroupId: null,
      assetGroupCode: node.accountNo,
      assetGroupName: node.accName,
      isParentGroup: false,
      isActive: true,
      levelNo: node.accLevel,
      chartOfAccountId: node.id,
      chartOfParentAccountId: row.parentId ?? null,
      assetType: formValues[`assetType_${node.id}`] ?? null,
      description: null,
      depreciationExpenseAccId:
        formValues[`depreciationExpenseAccId_${node.id}`] ?? null,
      accumulatedDepreciationAccId:
        formValues[`accumulatedDepreciationAccId_${node.id}`] ?? null,
      gainLossAccId: null,
      revaluationReserveAccId:
        formValues[`revaluationReserveAccId_${node.id}`] ?? null,
      children: []
    };
  };

  const onSubmit = (formValues) => {
    const checkedRows = flatRows.filter(
      (row) => checkedIds[row.node.id] && row.node.isParent === 'C'
    );
    if (!checkedRows.length) {
      notifyError('Select at least one account to map');
      return;
    }
    const payload = checkedRows.map((row) =>
      buildAssetGroupNode(row, formValues)
    );
    console.log(payload);
    // addAssetGroups(payload);
  };

  const fnClear = async () => {
    const goAhead = await checkForConfirmation({
      msg: 'You are going to clear all your selections and entries, the form will be empty.',
      isWarning: true
    });
    if (!goAhead) return;

    setCheckedIds({});
    reset();
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[CREATE]}
        isBack
      />

      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ overflowX: 'auto' }}>
              <Table bordered hover responsive>
                <thead className="thead-primary">
                  <tr>
                    <th style={{ width: '2.5rem' }}></th>
                    <th style={{ width: '3rem' }}></th>
                    <th>Account Name (Code)</th>
                    <th style={{ minWidth: '180px' }}>Type</th>
                    <th style={{ minWidth: '220px' }}>Depreciation GL</th>
                    <th style={{ minWidth: '220px' }}>
                      Accumulated Depreciation GL
                    </th>
                    <th style={{ minWidth: '220px' }}>Expense GL</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const { node, depth } = row;
                    const isLeaf = node.isParent === 'C';
                    const hasChildren = node.chartOfAccountTrees?.length > 0;
                    return (
                      <tr key={node.id}>
                        <td className="text-center align-middle">
                          {hasChildren && (
                            <button
                              type="button"
                              onClick={() => toggleExpand(node.id)}
                              style={{
                                cursor: 'pointer',
                                border: 'none',
                                background: 'none'
                              }}>
                              {collapsedIds[node.id] ? (
                                <BsChevronRight />
                              ) : (
                                <BsChevronDown />
                              )}
                            </button>
                          )}
                        </td>
                        <td className="text-center align-middle">
                          {!node.IsMapped && (
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={!!checkedIds[node.id]}
                              onChange={() => toggleChecked(row)}
                            />
                          )}
                        </td>
                        <td
                          className="align-middle"
                          style={{ paddingLeft: `${depth * 1.5 + 0.75}rem` }}>
                          {nameCode(node.accName, node.accountNo)}
                        </td>
                        <td>
                          {isLeaf && (
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              noBottomMargin
                              type="searchableDropdown"
                              name={`assetType_${node.id}`}
                              options={ASSET_TYPE_OPTIONS}
                              labelKey="label"
                              valueKey="value"
                              readOnly={node.IsMapped}
                              placeholder="Select Type"
                            />
                          )}
                        </td>
                        <td>
                          {isLeaf && (
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              noBottomMargin
                              type="searchableDropdown"
                              name={`depreciationExpenseAccId_${node.id}`}
                              options={glOptions}
                              labelKey="displayLabel"
                              valueKey="id"
                              readOnly={node.IsMapped}
                              placeholder="Select GL"
                            />
                          )}
                        </td>
                        <td>
                          {isLeaf && (
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              noBottomMargin
                              type="searchableDropdown"
                              name={`accumulatedDepreciationAccId_${node.id}`}
                              options={glOptions}
                              labelKey="displayLabel"
                              valueKey="id"
                              readOnly={node.IsMapped}
                              placeholder="Select GL"
                            />
                          )}
                        </td>
                        <td>
                          {isLeaf && (
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              noBottomMargin
                              type="searchableDropdown"
                              name={`revaluationReserveAccId_${node.id}`}
                              options={glOptions}
                              labelKey="displayLabel"
                              valueKey="id"
                              readOnly={node.IsMapped}
                              placeholder="Select GL"
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-3">
              <Button variant="danger" type="button" onClick={fnClear}>
                Reset
              </Button>
              <Button variant="success" type="submit" disabled={inProgress}>
                Save
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AssetGroupCreate;

