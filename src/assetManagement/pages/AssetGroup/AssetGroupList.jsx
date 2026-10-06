import React, { Fragment, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { MdDelete, MdEdit } from 'react-icons/md';
import pdfMake from 'pdfmake/build/pdfmake.js';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@assetManagement/hooks/use-get.hook';
import useDelete from '@assetManagement/hooks/use-delete';
import { API } from '@assetManagement/api/endPoint';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { checkForConfirmation } from '@accounting/utils/other-text';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const AssetGroupList = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetGroup;

  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const {
    data: { data: tableData = [] } = {},
    isLoading,
    refetch
  } = useGET(API.AssetGroup_Tree, null, hasViewPermission);

  const [excelLoading, setExcelLoading] = useState(false);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, filters, search) => {
    setColumnFilters(filters ?? []);
    setGlobalFilter(search ?? '');
  }, []);

  const nameCode = (name, code) => {
    if (!name) return '';
    return code ? `${name} (${code})` : name;
  };

  const columnValueGetters = {
    assetGroup: (item) => nameCode(item?.assetGroupName, item?.assetGroupCode),
    fixedAssetAcc: (item) => nameCode(item?.assetGlName, item?.assetGlAccNo),
    depreciationExpenseAcc: (item) =>
      nameCode(
        item?.depreciationExpenseAccName,
        item?.depreciationExpenseAccNo
      ),
    accumulatedDepreciationAcc: (item) =>
      nameCode(
        item?.accumulatedDepreciationAccName,
        item?.accumulatedDepreciationAccNo
      ),
    gainLossAcc: (item) => nameCode(item?.gainLossAccName, item?.gainLossAccNo),
    revaluationReserveAcc: (item) =>
      nameCode(item?.revaluationReserveAccName, item?.revaluationReserveAccNo),
    payableGL: (item) => nameCode(item?.payableGLName, item?.payableGLNo),
    expenseAcc: (item) => nameCode(item?.expenseAccName, item?.expenseAccNo),
    receivableAcc: (item) =>
      nameCode(item?.receivableAccName, item?.receivableAccNo),
    cashAcc: (item) => nameCode(item?.cashAccName, item?.cashAccNo),
    description: (item) => item?.description,
    isActive: (item) => item?.isActive
  };

  const matchesFilters = (item, filters) =>
    filters.every(({ id, value }) => {
      if (value === '' || value === undefined || value === null) return true;

      const getValue = columnValueGetters[id];
      if (!getValue) return true;

      const itemValue = getValue(item);
      if (typeof itemValue === 'boolean') {
        return String(itemValue) === String(value);
      }
      return itemValue
        ?.toString()
        .toLowerCase()
        .includes(String(value).trim().toLowerCase());
    });

  // Status is excluded (matches its own enableGlobalFilter: false on the column).
  const globalSearchableGetters = Object.entries(columnValueGetters)
    .filter(([id]) => id !== 'isActive')
    .map(([, getValue]) => getValue);

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableGetters.some((getValue) =>
      getValue(item)?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  // Rebuilds the tree from raw filters instead of trusting the table's row
  // model output — a matched row's `.original.children` still points at its
  // full, unfiltered subtree, so re-flattening it would leak unrelated rows.
  const filterAssetGroupTree = (nodes = [], filters = [], search = '') => {
    if (!filters?.length && !search?.trim()) return nodes;

    return nodes.reduce((acc, node) => {
      const matchedChildren = filterAssetGroupTree(
        node?.children ?? [],
        filters,
        search
      );
      const isMatch =
        matchesFilters(node, filters) && matchesGlobalFilter(node, search);

      if (isMatch || matchedChildren.length > 0) {
        acc.push({ ...node, children: matchedChildren });
      }

      return acc;
    }, []);
  };

  const columns = [
    {
      header: '',
      accessorKey: 'sl',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      meta: { hideInToggler: true }
    },
    {
      header: 'Asset Group',
      id: 'assetGroup',
      accessorFn: (row) => nameCode(row?.assetGroupName, row?.assetGroupCode),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Fixed Asset GL',
      id: 'fixedAssetAcc',
      accessorFn: (row) => nameCode(row?.assetGlName, row?.assetGlAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Depreciation Expense GL',
      id: 'depreciationExpenseAcc',
      accessorFn: (row) =>
        nameCode(
          row?.depreciationExpenseAccName,
          row?.depreciationExpenseAccNo
        ),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Accumulated Depreciation GL',
      id: 'accumulatedDepreciationAcc',
      accessorFn: (row) =>
        nameCode(
          row?.accumulatedDepreciationAccName,
          row?.accumulatedDepreciationAccNo
        ),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Gain/Loss GL',
      id: 'gainLossAcc',
      accessorFn: (row) => nameCode(row?.gainLossAccName, row?.gainLossAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Revaluation Reserve GL',
      id: 'revaluationReserveAcc',
      accessorFn: (row) =>
        nameCode(row?.revaluationReserveAccName, row?.revaluationReserveAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Payable GL',
      id: 'payableGL',
      accessorFn: (row) => nameCode(row?.payableGLName, row?.payableGLNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Expense GL',
      id: 'expenseAcc',
      accessorFn: (row) => nameCode(row?.expenseAccName, row?.expenseAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Receivable GL',
      id: 'receivableAcc',
      accessorFn: (row) =>
        nameCode(row?.receivableAccName, row?.receivableAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Cash GL',
      id: 'cashAcc',
      accessorFn: (row) => nameCode(row?.cashAccName, row?.cashAccNo),
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 200
    },
    {
      header: 'Description',
      id: 'description',
      accessorFn: (row) => row?.description,
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      enableSorting: false,
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? <span>🟢 Active</span> : <span>🔴 Inactive</span>;
      },
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Active' },
          { value: false, label: 'Inactive' }
        ]
      },
      filterFn: 'selectorFilter',
      enableGlobalFilter: false
    }
  ];

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: deleteAssetGroup } = useDelete(
    API.DEL_ASSET_GROUP,
    onDeleteSuccess
  );

  // Only leaf ("isParentGroup: false") rows are real, deletable asset group
  // records - parent rows are just structural COA categories.
  const handleDelete = async (item) => {
    if (item?.children?.length > 0) {
      notifyError('Remove the child asset groups first!');
      return;
    }
    if (!item?.id) return;

    const confirmed = await checkForConfirmation({
      title: 'Are you sure?',
      msg: `Deleting "${nameCode(item?.assetGroupName, item?.assetGroupCode)}", you won't be able to revert this!`,
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmed) deleteAssetGroup(item.id);
  };

  const handleEdit = (item) => {
    if (!item?.id) return;
    navigate('update', { state: { data: item, mode: 'update' } });
  };

  const actionIcons = [
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: ({ original: item = {} }) =>
        hasUpdatePermission && !item?.isParentGroup
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: ({ original: item = {} }) =>
        hasDeletePermission && !item?.isParentGroup
    }
  ];

  const glExportColumns = (item) => ({
    'Asset Group': nameCode(item?.assetGroupName, item?.assetGroupCode),
    'Depreciation Expense GL': nameCode(
      item?.depreciationExpenseAccName,
      item?.depreciationExpenseAccNo
    ),
    'Accumulated Depreciation GL': nameCode(
      item?.accumulatedDepreciationAccName,
      item?.accumulatedDepreciationAccNo
    ),
    'Gain/Loss GL': nameCode(item?.gainLossAccName, item?.gainLossAccNo),
    'Revaluation Reserve GL': nameCode(
      item?.revaluationReserveAccName,
      item?.revaluationReserveAccNo
    ),
    'Fixed Asset GL': nameCode(item?.assetGlName, item?.assetGlAccNo),
    'Payable GL': nameCode(item?.payableGLName, item?.payableGLNo),
    'Expense GL': nameCode(item?.expenseAccName, item?.expenseAccNo),
    'Receivable GL': nameCode(item?.receivableAccName, item?.receivableAccNo),
    'Cash GL': nameCode(item?.cashAccName, item?.cashAccNo),
    Description: item?.description ?? '',
    Status: item?.isActive ? 'Active' : 'Inactive'
  });

  const exportData = filterAssetGroupTree(
    tableData,
    columnFilters,
    globalFilter
  );

  const handleExportExcel = () => {
    exportToExcel(exportData, LIST, setExcelLoading, glExportColumns, true);
  };

  const flattenTreeForPdf = (nodes = [], depth = 0) =>
    nodes.flatMap((node) => [
      { ...glExportColumns(node), depth },
      ...flattenTreeForPdf(node?.children ?? [], depth + 1)
    ]);

  const printPdf = () => {
    const header = [
      'Asset Group',
      'Depreciation Expense GL',
      'Accumulated Depreciation GL',
      'Gain/Loss GL',
      'Revaluation Reserve GL',
      'Fixed Asset GL',
      'Payable GL',
      'Expense GL',
      'Receivable GL',
      'Cash GL',
      'Description',
      'Status'
    ].map((text) => ({ text, bold: true, fillColor: '#eeeeee' }));

    const rows = flattenTreeForPdf(exportData).map((row) => [
      { text: row['Asset Group'], margin: [row.depth * 10, 0, 0, 0] },
      row['Depreciation Expense GL'],
      row['Accumulated Depreciation GL'],
      row['Gain/Loss GL'],
      row['Revaluation Reserve GL'],
      row['Fixed Asset GL'],
      row['Payable GL'],
      row['Expense GL'],
      row['Receivable GL'],
      row['Cash GL'],
      row.Description,
      row.Status
    ]);

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              widths: [
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                '*',
                'auto'
              ],
              body: [header, ...rows]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${LIST}.pdf`);
  };

  return (
    <Fragment>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="card">
        <CommonCardHeader
          title={LIST}
          handleAdd={handleAddBtn}
          disabledAdd={!hasAddPermission}
          disabledFilter
        />

        {hasDownloadPermission && (
          <div className="d-flex justify-content-end gap-2 mt-3 me-3">
            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={printPdf}
                className="btn btn-success shadow sharp me-1"
                disabled={isLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                type="button"
                onClick={handleExportExcel}
                className="btn btn-info shadow sharp me-1"
                disabled={isLoading || excelLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={tableData ?? []}
              isTree={true}
              childKey="children"
              isLoading={isLoading}
              onFilteredDataChange={handleFilteredDataChange}
              canPaginate={false}
              showColFilter={true}
              showColVisibilitySetting
              isHeaderSticky
              isExpanded
              actionIcons={actionIcons}
              // rowClassName={(original) => {
              //   if (original?.levelNo === 1) return 'fw-bold';
              // }}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default AssetGroupList;
