import { Fragment, useCallback, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import CreateOrUpdateParentGL from '@accounting/components/centralconfiguration/parent-gl/create-or-update-parent-gl.component';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import { checkForConfirmation } from '@accounting/utils/other-text';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { scrollToTopOnAction } from '@/utilities/helperUtils';

const { CONFIG_TITLE_TXT, PARENT_TXT, PARENT_LIST_TXT, PARENT_CREATE_TXT } =
  BREADCRUMB_TEXT.glModule;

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
    header: 'GL Name',
    accessorKey: 'accName',
    enableColumnFilter: true,
    filterFn: 'customFilter',
    size: 280
  },
  {
    header: 'GL Code',
    accessorKey: 'accountNo',
    enableColumnFilter: true,
    filterFn: 'customFilter'
  },
  {
    header: 'GL Type',
    accessorKey: 'accTypeName',
    enableColumnFilter: true,
    filterFn: 'customFilter',
    meta: { align: 'center' }
  },
  // {
  //   header: 'Currency',
  //   accessorKey: 'currencyCode',
  //   enableColumnFilter: true,
  //   filterFn: 'customFilter',
  //   meta: { align: 'center' }
  // },
  {
    header: 'Parent GL Code',
    accessorKey: 'accParent',
    enableColumnFilter: true,
    enableSorting: false,
    filterFn: 'customFilter'
  },
  {
    header: 'Status',
    accessorKey: 'accStatus',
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

// Pure - doesn't touch component state/props, so it's hoisted to module
// scope instead of being redefined inside the component on every render.
function matchesFilter(item, filters) {
  return filters.every((filter) => {
    const itemValue = item[filter.id];
    const filterValue = filter.value;

    // Handle boolean comparison
    if (typeof itemValue === 'boolean') {
      return itemValue.toString() === filterValue.toLowerCase();
    }

    // Handle case-insensitive string matching
    if (typeof itemValue === 'string') {
      return itemValue.toLowerCase().includes(filterValue.toLowerCase());
    }

    // Handle other types (e.g., numbers)
    return itemValue == filterValue;
  });
}

function ParentGL() {
  const [isLoading, setIsLoading] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [editData, setEditData] = useState();
  const [filters, setFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const {
    data,
    isLoading: ParentLoading,
    refetch
  } = useGET(API.GetChartOfParentAccountTree, null, hasViewPermission);

  const handleFilteredDataChange = useCallback(
    (_data, columnFilters, search) => {
      setFilters(columnFilters ?? []);
      setGlobalFilter(search ?? '');
    },
    []
  );

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        'GL Name': obj?.accName,
        'GL Code': obj?.accountNo,
        'Acc Type Name': obj?.accTypeName,
        Currency: obj?.currencyCode,
        'Parent GL Code': obj?.accParent,
        // 'Allow Auto Transaction':
        //   obj?.allowAutoTransaction === true ? 'Active ' : 'Inactive',
        // 'Allow Manual Transaction':
        //   obj?.allowManualTransaction === true ? 'Active' : 'Inactive',
        Status: obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filterTree(tableData, filters, globalFilter),
      'Parent GL',
      setIsLoading,
      transformProperties
    );
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const tableData = data?.data ?? [];

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: deleteChartOfParentAccount, isLoading: isDeleteLoading } =
    useDelete(API.DeleteChartOfParentAccount, onSuccess);

  const handleCloseForm = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);

      setEditData(response?.data?.data);
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Error fetching data from API'
      );
    }
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    fetchEditData(item?.id);
    scrollToTopOnAction();
  };

  const handleDelete = async (item) => {
    if (!item?.id || isDeleteLoading) return;

    const confirmation = await checkForConfirmation({
      msg: `Deleting "${item?.accName}", you won't be able to revert this!`,
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmation) {
      deleteChartOfParentAccount(item?.id);
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: ({ original: item = {} }) => parseInt(item?.accLevel) > 1
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: ({ original: item = {} }) => parseInt(item?.accLevel) > 1,
      disableHandler: () => isDeleteLoading
    }
  ];

  // Same columns as `columns` above with enableGlobalFilter !== false
  // (excludes 'sl' and 'Status', which both opt out explicitly).
  const globalSearchableKeys = [
    'accName',
    'accountNo',
    'accTypeName',
    'accParent'
  ];

  function matchesGlobalFilter(item, search) {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  }

  function filterTree(data, filters, search = '') {
    function filterNode(node, filters) {
      const matchedChildren = (node.chartOfAccountTrees || [])
        .map((child) => filterNode(child, filters))
        .filter((child) => child !== null);

      const isMatch =
        matchesFilter(node, filters) && matchesGlobalFilter(node, search);

      // If the node itself matches or any of its children match, include it
      if (isMatch || matchedChildren.length > 0) {
        return {
          ...node,
          chartOfAccountTrees:
            matchedChildren.length > 0 ? matchedChildren : null
        };
      }

      // If no match, return null
      return null;
    }

    return data
      .map((node) => filterNode(node, filters))
      .filter((node) => node !== null);
  }

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={PARENT_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={PARENT_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={addBtn ? PARENT_CREATE_TXT : PARENT_LIST_TXT}
          handleClose={handleCloseBtn}
          handleAdd={handleAddBtn}
          addbtn={addBtn}
          disabledAdd={!hasAddPermission}
          enableExport={hasDownloadPermission}
          handleExport={handleExport}
          excelIsLoading={isLoading}
          disabledFilter
        />

        {addBtn && (hasAddPermission || hasUpdatePermission) && (
          <CreateOrUpdateParentGL
            closeBtn={handleCloseForm}
            editItem={editData}
            setEditFn={setEditData}
            refetch={refetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={tableData ?? []}
              isTree={true}
              childKey="chartOfAccountTrees"
              isLoading={ParentLoading}
              onFilteredDataChange={handleFilteredDataChange}
              canPaginate={false}
              showColFilter={true}
              showColVisibilitySetting
              actionIcons={actionIcons}
              isHeaderSticky
              rowClassName={(original) => {
                if (original?.accLevel === 1) return 'fw-bold';
                if (original?.accLevel === 4) return 'fst-italic';
              }}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
}

export default ParentGL;
