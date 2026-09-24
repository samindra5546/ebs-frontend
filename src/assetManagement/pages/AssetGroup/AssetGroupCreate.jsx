import { useMemo, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

import TableLoaderSkeleton from '@/shared/components/table/TableLoaderSkeleton';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';

const ASSET_TYPE_OPTIONS = [
  { label: 'Tangible', value: 1 },
  { label: 'Intangible', value: 2 }
];

const ASSET_GROUP_CODE_MAX_LENGTH = 3;

const nameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

const REQUIRED_LEAF_FIELDS = [
  { key: 'assetGroupCode', label: 'Asset Group Code' },
  { key: 'assetType', label: 'Type' },
  { key: 'depreciationExpenseAccId', label: 'Depreciation Expense GL' },
  { key: 'accumulatedDepreciationAccId', label: 'Accumulated Depreciation GL' },
  { key: 'gainLossAccId', label: 'Gain/Loss GL' },
  { key: 'revaluationReserveAccId', label: 'Revaluation Reserve GL' },
  { key: 'payableGLId', label: 'Payable GL' },
  { key: 'expenseAccId', label: 'Expense GL' },
  { key: 'receivableAccId', label: 'Receivable GL' },
  { key: 'cashAccId', label: 'Cash GL' }
];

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
      values[`expenseAccId_${node.id}`] = node.expenseAccId ?? null;
      values[`receivableAccId_${node.id}`] = node.receivableAccId ?? null;
      values[`cashAccId_${node.id}`] = node.cashAccId ?? null;
    });
    return values;
  }, [flatRows]);

  const { control, handleSubmit, reset } = useForm({
    values: rowDefaultValues
  });

  const [errors, setErrors] = useState({});

  const clearFieldError = (fieldName) =>
    setErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });

  const collectLeafIds = (node) => {
    if (node.isParent === 'C') return [node.id];
    return (node.chartOfAccountTrees ?? []).flatMap(collectLeafIds);
  };

  const [collapsedIds, setCollapsedIds] = useState({});
  const toggleExpand = (id) =>
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));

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

  const checkedLeafCount = (node) =>
    collectLeafIds(node).filter((id) => checkedIds[id]).length;

  const isNodeChecked = (node) => {
    if (node.isParent === 'C') return !!checkedIds[node.id];
    const leafIds = collectLeafIds(node);
    return leafIds.length > 0 && leafIds.every((id) => checkedIds[id]);
  };

  const hasCheckedDescendant = (node) => checkedLeafCount(node) > 0;

  const isNodePartiallyChecked = (node) =>
    node.isParent === 'P' && hasCheckedDescendant(node) && !isNodeChecked(node);

  const toggleChecked = (node) => {
    if (node.isParent !== 'C') return;
    setErrors({});
    setCheckedIds((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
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

  const buildAssetGroupNode = (node, parentNode, formValues) => {
    const isLeaf = node.isParent === 'C';
    const includedChildren = (node.chartOfAccountTrees ?? []).filter(
      hasCheckedDescendant
    );

    return {
      parentAssetGroupId: parentNode?.assetGroupId ?? null,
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
      expenseAccId: isLeaf
        ? (formValues[`expenseAccId_${node.id}`] ?? null)
        : null,
      receivableAccId: isLeaf
        ? (formValues[`receivableAccId_${node.id}`] ?? null)
        : null,
      cashAccId: isLeaf ? (formValues[`cashAccId_${node.id}`] ?? null) : null,
      children: includedChildren.map((child) =>
        buildAssetGroupNode(child, node, formValues)
      )
    };
  };

  const collectTopLevelEntries = (nodes, parentNode = null) =>
    (nodes ?? []).flatMap((node) => {
      if (!hasCheckedDescendant(node)) return [];
      if (node.IsMapped) {
        return collectTopLevelEntries(node.chartOfAccountTrees ?? [], node);
      }
      return [{ node, parentNode }];
    });

  const onSubmit = (formValues) => {
    const checkedLeafRows = flatRows.filter(
      (row) => checkedIds[row.node.id] && row.node.isParent === 'C'
    );
    if (!checkedLeafRows.length) {
      notifyError('Select at least one account to map');
      return;
    }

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

    const payload = collectTopLevelEntries(treeData).map(
      ({ node, parentNode }) =>
        buildAssetGroupNode(node, parentNode, formValues)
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
                    <th style={{ minWidth: '220px' }}>Expense GL</th>
                    <th style={{ minWidth: '220px' }}>Receivable GL</th>
                    <th style={{ minWidth: '220px' }}>Cash GL</th>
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
                                disabled={!isLeaf}
                                ref={(el) => {
                                  if (el)
                                    el.indeterminate =
                                      isNodePartiallyChecked(node);
                                }}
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
                                onChangeCustom={() =>
                                  clearFieldError(`assetGroupCode_${node.id}`)
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(`assetType_${node.id}`)
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(
                                    `depreciationExpenseAccId_${node.id}`
                                  )
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(
                                    `accumulatedDepreciationAccId_${node.id}`
                                  )
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(`gainLossAccId_${node.id}`)
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(
                                    `revaluationReserveAccId_${node.id}`
                                  )
                                }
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
                                onChangeHandler={() =>
                                  clearFieldError(`payableGLId_${node.id}`)
                                }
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
                                name={`expenseAccId_${node.id}`}
                                onChangeHandler={() =>
                                  clearFieldError(`expenseAccId_${node.id}`)
                                }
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
                                name={`receivableAccId_${node.id}`}
                                onChangeHandler={() =>
                                  clearFieldError(`receivableAccId_${node.id}`)
                                }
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
                                name={`cashAccId_${node.id}`}
                                onChangeHandler={() =>
                                  clearFieldError(`cashAccId_${node.id}`)
                                }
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
                                onChangeCustom={() =>
                                  clearFieldError(`description_${node.id}`)
                                }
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
