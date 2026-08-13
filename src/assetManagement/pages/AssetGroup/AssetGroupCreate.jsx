import React, { useMemo, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import TableLoaderSkeleton from '@/shared/components/table/TableLoaderSkeleton';

const ASSET_TYPE_OPTIONS = [
  { label: 'Tangible', value: 1 },
  { label: 'Intangible', value: 2 }
];

const ASSET_GROUP_CODE_MAX_LENGTH = 3;

const nameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

// Every one of these becomes mandatory the moment its row (leaf) is checked.
// Description is intentionally excluded - optional even on a checked row.
const REQUIRED_LEAF_FIELDS = [
  { key: 'assetGroupCode', label: 'Asset Group Code' },
  { key: 'assetType', label: 'Type' },
  { key: 'depreciationExpenseAccId', label: 'Depreciation Expense GL' },
  { key: 'accumulatedDepreciationAccId', label: 'Accumulated Depreciation GL' },
  { key: 'gainLossAccId', label: 'Gain/Loss GL' },
  { key: 'revaluationReserveAccId', label: 'Revaluation Reserve GL' },
  { key: 'payableGLId', label: 'Payable GL' }
];

// CreateAssetGroup_Tree's own accParentId is always null - the hierarchy
// only exists via chartOfAccountTrees nesting, so the parent id has to be
// carried down through recursion rather than read off the node itself.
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

  const { data: treeRes, isLoading: isTreeLoading } = useGET(
    API.CreateAssetGroup_Tree,
    null,
    true
  );
  const treeData = treeRes?.data ?? [];
  const flatRows = useMemo(() => flattenTree(treeData), [treeData]);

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

  // Already-mapped ("IsMapped: true") leaf nodes come back from
  // CreateAssetGroup_Tree already carrying their own config
  // (assetType/depreciationExpenseAccId/etc.) - seed the per-row fields from
  // that so the form shows the existing mapping instead of blank inputs.
  // `values` (not `defaultValues`) because treeData/flatRows resolve
  // asynchronously after the GET completes - `defaultValues` only applies
  // once at mount and would miss it; `values` reactively re-populates when
  // the reference changes (matches the convention already used elsewhere in
  // this module, see asset-management-guide.md).
  const rowDefaultValues = useMemo(() => {
    const values = {};
    flatRows.forEach(({ node }) => {
      if (node.isParent !== 'C') return;
      values[`assetGroupCode_${node.id}`] = node.assetGroupCode ?? null;
      values[`description_${node.id}`] = node.description ?? null;
      values[`assetType_${node.id}`] = node.assetType ?? null;
      values[`depreciationExpenseAccId_${node.id}`] =
        node.depreciationExpenseAccId ?? null;
      values[`accumulatedDepreciationAccId_${node.id}`] =
        node.accumulatedDepreciationAccId ?? null;
      values[`gainLossAccId_${node.id}`] = node.gainLossAccId ?? null;
      values[`revaluationReserveAccId_${node.id}`] =
        node.revaluationReserveAccId ?? null;
      values[`payableGLId_${node.id}`] = node.payableGLId ?? null;
    });
    return values;
  }, [flatRows]);

  const { control, handleSubmit, reset } = useForm({
    values: rowDefaultValues
  });
  // Deliberately NOT a yup resolver + RHF's own formState.errors here.
  // CommonInputFields' text/textarea inputs call `control.setError(name,
  // null)` on every keystroke regardless of whether a resolver exists (RHF's
  // default validation mode is 'onSubmit' anyway, so a resolver wouldn't even
  // run per keystroke) - but that setError call still broadcasts to any
  // component subscribed to formState.errors, so reading the real errors
  // here would re-render this whole (large, tree-shaped) table on every
  // keystroke in any row regardless of resolver choice. Separately, "required
  // once checked" depends on checkedIds (plain React state, not a form
  // value), which yup's .when() can't see without first moving checkbox
  // state into RHF fields - a bigger restructure than this validation needs.
  // So: a plain, manually-driven errors map instead - populated only on a
  // submit attempt (see onSubmit) and cleared on the next interaction.
  const [errors, setErrors] = useState({});

  // Only leaves are ever stored in checkedIds - a "P" node's checked state is
  // always derived from its own children (see isNodeChecked), never stored.
  const collectLeafIds = (node) => {
    if (node.isParent === 'C') return [node.id];
    return (node.chartOfAccountTrees ?? []).flatMap(collectLeafIds);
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

  // Only leaves are ever stored here - a "P" node's checked state is always
  // derived (see isNodeChecked), so it never needs its own entry.
  const [checkedIds, setCheckedIds] = useState({});

  // A "P" node is checked when it HAS children and every one of its direct
  // children is checked (recursively) - so checking every leaf under a
  // parent auto-checks the parent, and unchecking any one of them
  // auto-unchecks it again. No separate state to keep in sync.
  const isNodeChecked = (node) => {
    if (node.isParent === 'C') return !!checkedIds[node.id];
    const children = node.chartOfAccountTrees ?? [];
    return children.length > 0 && children.every(isNodeChecked);
  };

  // Clicking a "P" row cascades to all its leaf descendants at once - it
  // checks them all if the group isn't fully checked yet, or unchecks them
  // all if it already is (mirrors the group's own current derived state).
  const toggleChecked = (node) => {
    setErrors({});
    if (node.isParent === 'P') {
      const leafIds = collectLeafIds(node);
      const willCheck = !isNodeChecked(node);
      setCheckedIds((prev) => {
        const next = { ...prev };
        leafIds.forEach((id) => {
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

  // parentAssetGroupId/chartOfParentAccountId now come straight off the node
  // returned by CreateAssetGroup_Tree (assetGroupParentId/
  // chartOfParentAccountId) instead of always being null - optional chaining
  // since not every node is guaranteed to carry them. assetGroupCode used to
  // be backend-generated (never sent) - the backend now validates it, so it's
  // a required per-row text input instead (see REQUIRED_LEAF_FIELDS). Only
  // leaf ("C") rows carry these inputs, so parent ("P") entries send null.
  const buildAssetGroupNode = (node, formValues) => {
    const isLeaf = node.isParent === 'C';
    const checkedChildren = (node.chartOfAccountTrees ?? []).filter(
      isNodeChecked
    );

    return {
      parentAssetGroupId: node?.assetGroupParentId ?? null,
      // A parent group IS the chart-of-account parent, so it sends its own id
      // here. A leaf keeps pointing at whatever parent the tree gave it.
      //
      // The two id keys are mutually exclusive by row type: a parent fills
      // this one and leaves assetGlAccId null, a leaf does the reverse. They
      // briefly carried the same value on a parent row; that duplication is
      // gone.
      chartOfParentAccountId: !isLeaf
        ? node.id
        : (node?.chartOfParentAccountId ?? null),
      assetGroupCode: isLeaf
        ? formValues[`assetGroupCode_${node.id}`] || null
        : null,
      assetGroupName: node.accName,
      isParentGroup: !isLeaf,
      isActive: true,
      levelNo: node.accLevel,
      // The Chart-of-Account node this group maps to. Leaf rows only - a
      // parent's id already travels as chartOfParentAccountId above, so
      // repeating it here would send the same value twice under two keys.
      //
      // Note the payload key differs from the tree's own `chartOfAccountId`
      // naming, so don't "correct" it back to match the source data.
      assetGlAccId: isLeaf ? node.id : null,
      assetType: isLeaf ? (formValues[`assetType_${node.id}`] ?? null) : null,
      description: isLeaf ? formValues[`description_${node.id}`] || null : null,
      depreciationExpenseAccId: isLeaf
        ? (formValues[`depreciationExpenseAccId_${node.id}`] ?? null)
        : null,
      accumulatedDepreciationAccId: isLeaf
        ? (formValues[`accumulatedDepreciationAccId_${node.id}`] ?? null)
        : null,
      gainLossAccId: isLeaf
        ? (formValues[`gainLossAccId_${node.id}`] ?? null)
        : null,
      revaluationReserveAccId: isLeaf
        ? (formValues[`revaluationReserveAccId_${node.id}`] ?? null)
        : null,
      payableGLId: isLeaf
        ? (formValues[`payableGLId_${node.id}`] ?? null)
        : null,
      children: checkedChildren.map((child) =>
        buildAssetGroupNode(child, formValues)
      )
    };
  };

  // A checked node only becomes its own top-level payload entry if its
  // nearest ancestor isn't ALSO checked - otherwise it's already nested
  // inside that ancestor's own `children` (see buildAssetGroupNode).
  const collectTopLevelChecked = (nodes) =>
    (nodes ?? []).flatMap((node) =>
      isNodeChecked(node)
        ? [node]
        : collectTopLevelChecked(node.chartOfAccountTrees ?? [])
    );

  const onSubmit = (formValues) => {
    const checkedLeafRows = flatRows.filter(
      (row) => checkedIds[row.node.id] && row.node.isParent === 'C'
    );
    if (!checkedLeafRows.length) {
      notifyError('Select at least one account to map');
      return;
    }

    // Every field is mandatory the moment its row gets checked (directly or
    // via a parent's cascade) - collect per-field messages (shown inline by
    // CommonInputFields) plus a summary toast naming the incomplete rows.
    const fieldErrors = {};
    const incompleteRowNames = [];

    checkedLeafRows.forEach(({ node }) => {
      let isIncomplete = false;
      REQUIRED_LEAF_FIELDS.forEach(({ key, label }) => {
        const value = formValues[`${key}_${node.id}`];
        if (value === null || value === undefined || value === '') {
          fieldErrors[`${key}_${node.id}`] = {
            message: `${label} is required`
          };
          isIncomplete = true;
        }
      });
      // Safety net for a value that never went through the capped input
      // (form reset/rehydration), since maxLength only guards typing/paste.
      const code = formValues[`assetGroupCode_${node.id}`];
      if (
        typeof code === 'string' &&
        code.trim().length > ASSET_GROUP_CODE_MAX_LENGTH
      ) {
        fieldErrors[`assetGroupCode_${node.id}`] = {
          message: `Asset Group Code cannot exceed ${ASSET_GROUP_CODE_MAX_LENGTH} characters`
        };
        isIncomplete = true;
      }

      if (isIncomplete) {
        incompleteRowNames.push(nameCode(node.accName, node.accountNo));
      }
    });

    if (incompleteRowNames.length) {
      setErrors(fieldErrors);
      notifyError(
        `Fill in every field for the selected row(s): ${incompleteRowNames.join(', ')}`
      );
      return;
    }
    setErrors({});

    const topLevelNodes = collectTopLevelChecked(treeData);
    const payload = topLevelNodes.map((node) =>
      buildAssetGroupNode(node, formValues)
    );

    // console.log(payload);
    addAssetGroups(payload);
  };

  const fnClear = async () => {
    const goAhead = await checkForConfirmation({
      msg: 'You are going to clear all your selections and entries, the form will be empty.',
      isWarning: true
    });
    if (!goAhead) return;

    setCheckedIds({});
    setErrors({});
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
                    <th style={{ minWidth: '150px' }}>Asset Group Code</th>
                    <th style={{ minWidth: '150px' }}>Type</th>
                    <th style={{ minWidth: '220px' }}>
                      Depreciation Expense GL
                    </th>
                    <th style={{ minWidth: '220px' }}>
                      Accumulated Depreciation GL
                    </th>
                    <th style={{ minWidth: '220px' }}>Gain/Loss GL</th>
                    <th style={{ minWidth: '220px' }}>
                      Revaluation Reserve GL
                    </th>
                    <th style={{ minWidth: '220px' }}>Payable GL</th>
                    <th style={{ minWidth: '180px' }}>Description</th>
                  </tr>
                </thead>
                {isTreeLoading ? (
                  <TableLoaderSkeleton rowCount={10} />
                ) : (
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
                                checked={isNodeChecked(node)}
                                onChange={() => toggleChecked(node)}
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
                                type="text"
                                name={`assetGroupCode_${node.id}`}
                                maxLength={ASSET_GROUP_CODE_MAX_LENGTH}
                                disabled={node.IsMapped}
                                placeholder="Enter Code"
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
                                name={`gainLossAccId_${node.id}`}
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
                          <td>
                            {isLeaf && (
                              <CommonInputFields
                                control={control}
                                errors={errors}
                                noBottomMargin
                                type="searchableDropdown"
                                name={`payableGLId_${node.id}`}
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
                                type="text"
                                name={`description_${node.id}`}
                                disabled={node.IsMapped}
                                placeholder="Description"
                              />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                )}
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
