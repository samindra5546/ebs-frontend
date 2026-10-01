// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsChevronDown, BsChevronRight } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import TableLoaderSkeleton from '@/shared/components/table/TableLoaderSkeleton';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import TableNoDataFound from '@accounting/components/common/TableNoDataFound';
import { reconGlTypes } from '@accounting/utils/constants';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

const ACC_TYPE = {
  Asset: 1,
  Liability: 2,
  Equity: 3,
  Income: 4,
  Expense: 5
};

const GL_COLUMNS = [
  {
    key: 'depreciationExpenseAccId',
    label: 'Depreciation Expense GL',
    accTypeIds: [ACC_TYPE.Expense]
  },
  {
    key: 'accumulatedDepreciationAccId',
    label: 'Accumulated Depreciation GL',
    accTypeIds: [ACC_TYPE.Liability]
  },
  {
    key: 'gainLossAccId',
    label: 'Gain/Loss GL',
    accTypeIds: [ACC_TYPE.Income]
  },
  {
    key: 'revaluationReserveAccId',
    label: 'Revaluation Reserve GL',
    accTypeIds: [ACC_TYPE.Liability, ACC_TYPE.Equity]
  },
  {
    key: 'payableGLId',
    label: 'Payable GL',
    accTypeIds: [ACC_TYPE.Liability],
    reconGLFor: reconGlTypes.Vendor
  },
  {
    key: 'expenseAccId',
    label: 'Expense GL',
    accTypeIds: [ACC_TYPE.Expense]
  },
  {
    key: 'receivableAccId',
    label: 'Receivable GL',
    accTypeIds: [ACC_TYPE.Asset],
    reconGLFor: reconGlTypes.Customer
  },
  {
    key: 'cashAccId',
    label: 'Cash GL',
    accTypeIds: [ACC_TYPE.Asset]
  }
];

const matchesGlColumn = (gl, { accTypeIds, reconGLFor }) =>
  accTypeIds.includes(gl.accTypeId) &&
  (reconGLFor
    ? gl.isReconGL === true && gl.reconGLFor === reconGLFor
    : !gl.isReconGL);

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
  ...GL_COLUMNS.map(({ key, label }) => ({ key, label }))
];

const TABLE_COLUMN_COUNT = 6 + GL_COLUMNS.length;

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

  const {
    data: treeRes,
    isLoading: isTreeLoading,
    isError: isTreeError
  } = useGET(API.CreateAssetGroup_Tree, null, true);
  const treeData = useMemo(
    () => (Array.isArray(treeRes?.data) ? treeRes.data : []),
    [treeRes]
  );
  const flatRows = useMemo(() => flattenTree(treeData), [treeData]);

  const {
    data: glListRes,
    isLoading: isGlLoading,
    isError: isGlError
  } = useGET(`${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`, null, true);

  const isPageLoading = isTreeLoading || isGlLoading;
  const hasRows = flatRows.length > 0;

  const glOptions = useMemo(
    () =>
      (Array.isArray(glListRes?.data) ? glListRes.data : []).map((gl) => ({
        ...gl,
        displayLabel: nameCode(gl.accName, gl.accountNo)
      })),
    [glListRes]
  );

  const glOptionsByColumn = useMemo(
    () =>
      Object.fromEntries(
        GL_COLUMNS.map((column) => [
          column.key,
          glOptions.filter((gl) => matchesGlColumn(gl, column))
        ])
      ),
    [glOptions]
  );

  const getGlColumnOptions = (columnKey, savedGlId) => {
    const columnOptions = glOptionsByColumn[columnKey] ?? [];
    if (!savedGlId || columnOptions.some((gl) => gl.id === savedGlId)) {
      return columnOptions;
    }
    const savedGl = glOptions.find((gl) => gl.id === savedGlId);
    return savedGl ? [savedGl, ...columnOptions] : columnOptions;
  };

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
            {!isPageLoading && isGlError && (
              <div className="alert alert-warning py-2">
                GL accounts could not be loaded, so the GL columns have no
                options. Reload the page to try again.
              </div>
            )}
            {!isPageLoading && !isGlError && hasRows && !glOptions.length && (
              <div className="alert alert-warning py-2">
                No active GL accounts were found, so the GL columns have no
                options.
              </div>
            )}
            <div style={{ overflowX: 'auto' }}>
              <Table bordered hover responsive>
                <thead className="thead-primary">
                  <tr>
                    <th style={{ width: '2.5rem' }}></th>
                    <th style={{ width: '3rem' }}></th>
                    <th>Account Name (Code)</th>
                    <th style={{ minWidth: '150px' }}>Asset Group Code</th>
                    <th style={{ minWidth: '150px' }}>Type</th>
                    {GL_COLUMNS.map(({ key, label }) => (
                      <th key={key} style={{ minWidth: '220px' }}>
                        {label}
                      </th>
                    ))}
                    <th style={{ minWidth: '180px' }}>Description</th>
                  </tr>
                </thead>
                {isPageLoading && <TableLoaderSkeleton rowCount={10} />}
                {!isPageLoading && !hasRows && (
                  <tbody>
                    <TableNoDataFound
                      colSpan={TABLE_COLUMN_COUNT}
                      title={
                        isTreeError
                          ? 'Accounts could not be loaded'
                          : 'No accounts available'
                      }
                      hint={
                        isTreeError
                          ? 'Something went wrong while fetching the chart of accounts. Reload the page to try again.'
                          : 'There are no chart of account entries to map into asset groups.'
                      }
                    />
                  </tbody>
                )}
                {!isPageLoading && hasRows && (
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
                          {GL_COLUMNS.map(({ key }) => {
                            const columnOptions = isLeaf
                              ? getGlColumnOptions(key, node[key])
                              : [];
                            return (
                              <td key={key}>
                                {isLeaf && (
                                  <CommonInputFields
                                    control={control}
                                    errors={errors}
                                    noBottomMargin
                                    type="searchableDropdown"
                                    name={`${key}_${node.id}`}
                                    onChangeHandler={() =>
                                      clearFieldError(`${key}_${node.id}`)
                                    }
                                    options={columnOptions}
                                    labelKey="displayLabel"
                                    valueKey="id"
                                    readOnly={node.IsMapped}
                                    placeholder={
                                      columnOptions.length
                                        ? 'Select GL'
                                        : 'No matching GL'
                                    }
                                  />
                                )}
                              </td>
                            );
                          })}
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
              <Button
                variant="danger"
                type="button"
                onClick={fnClear}
                disabled={isPageLoading || !hasRows}>
                Reset
              </Button>
              <Button
                variant="success"
                type="submit"
                disabled={inProgress || isPageLoading || !hasRows}>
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
