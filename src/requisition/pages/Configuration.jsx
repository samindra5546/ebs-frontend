// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import ApprovalChain from '@requisition/components/approver-config/ApprovalChain';
import ApprovalChainModal from '@requisition/components/approver-config/ApprovalChainModal';
import {
  approvalRuleOf,
  ruleShortLabel,
  sortBySequence,
  userDisplayName
} from '@requisition/components/approver-config/approvalRules';
import useDelete from '@requisition/hooks/useDelete';
import useGET from '@requisition/hooks/useGet';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import {
  REQUISITION_CONFIG_CREATE,
  REQUISITION_CONFIG_UPDATE
} from '@requisition/utils/routePathName';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';

const USER_TYPE = { APPROVER: 1, NOTIFIER: 2 };

// `{ id, name }` - the shape CommonFilterFields' dropdowns read.
const TYPE_FILTER_OPTIONS = [
  { id: USER_TYPE.APPROVER, name: 'Approver' },
  { id: USER_TYPE.NOTIFIER, name: 'Notifier' }
];

// Config type pill: Approver in the primary tint, Notifier in amber.
const TypeBadge = ({ userType, name }) => (
  <span
    className="badge rounded-pill"
    style={
      userType === USER_TYPE.APPROVER
        ? {
            background: 'var(--rgba-primary-2, #dbe6fb)',
            color: 'var(--primary)'
          }
        : { background: '#fdf1cf', color: '#8a6100' }
    }>
    {name}
  </span>
);

// User count pill: neutral, so it does not compete with the type pill.
const CountBadge = ({ count }) => (
  <span
    className="badge rounded-pill"
    style={{
      minWidth: '2rem',
      background: 'var(--body-bg)',
      border: '1px solid var(--border-color)',
      color: 'var(--table-body-text)'
    }}>
    {count}
  </span>
);

const Configuration = () => {
  const { hasViewPermission, hasAddPermission, hasDownloadPermission } =
    useAccessPermission();
  const navigate = useNavigate();

  const { REQUISITION_TITLE__TXT, REQUISITION_CONFIG } = BREADCRUMB_TEXT;

  const [searchLayout, setSearchLayout] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  // The approver configuration whose "by amount" view is open, or null.
  const [chainConfig, setChainConfig] = useState(null);
  // Server-side filters of RequisitionConfiguration/GetAll. The field names
  // ARE the query parameter names (UserType, DepartmentId, UserId).
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const isSearching = useIsSearching(searchValues);

  const { data: deptDropdown } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN,
    null,
    searchLayout
  );
  const { data: userDropdown } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL,
    isEnable: searchLayout
  });

  const searchFields = useMemo(
    () => [
      {
        label: 'Configuration Type',
        name: 'UserType',
        isSearchable: true,
        placeholder: 'Select Type',
        options: TYPE_FILTER_OPTIONS
      },
      {
        label: 'Department',
        name: 'DepartmentId',
        isSearchable: true,
        placeholder: 'Select Department',
        options: deptDropdown?.data ?? []
      },
      {
        label: 'User',
        name: 'UserId',
        isSearchable: true,
        placeholder: 'Select User',
        options: (userDropdown?.data ?? []).map((u) => ({
          id: u.id,
          name: u.designation ? `${u.name} · ${u.designation}` : u.name
        }))
      }
    ],
    [deptDropdown, userDropdown]
  );

  const { data, isLoading, refetch } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION_CONFIG}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams: searchValues,
    isEnable: hasViewPermission
  });

  // Excel of the rows on screen (the page being shown, with its filters):
  // one line per user, in sequence order.
  const handleExport = () => {
    const exportRows = (data?.data?.data ?? []).flatMap((row) =>
      sortBySequence(row.users).map((user) => ({ ...user, config: row }))
    );
    if (!exportRows.length) {
      notifyError('No data to download');
      return;
    }
    const transformProperties = (user) => ({
      'Configuration Type': user.config?.userTypeName ?? '',
      Department: user.config?.departmentName ?? '',
      Sequence: user.sequence ?? '',
      'Employee Name': userDisplayName(user),
      'User Name': user.userName ?? '',
      Designation: user.designation ?? '',
      // Same wording as the list ("Any amount" / "Above 100,000" /
      // "500 – 10,000"), not the backend's `thresholdLabel` ("> 100,000",
      // blank for "any"). Notifiers have no amount rule.
      Threshold:
        user.config?.userType === USER_TYPE.APPROVER
          ? ruleShortLabel(approvalRuleOf(user))
          : ''
    });
    exportToExcel(
      exportRows,
      'Notifier Approver Configuration',
      setIsExporting,
      transformProperties,
      true
    );
  };

  const { mutate: deleteConfig } = useDelete({
    endpoint: API.DELETE_REQUISITION_CONFIG,
    onSuccess: (message) => {
      notifySuccess(message || 'Configuration deleted successfully');
      refetch();
    }
  });

  // Removes every user of that department + type, so the dialog says so.
  const handleDelete = (row) =>
    deleteConfirmation({
      text: `Are you sure you want to delete the ${row.userTypeName ?? ''} configuration of ${row.departmentName ?? 'this department'}? All ${row.userCount ?? ''} users in it will be removed.`
    }).then(
      (result) =>
        result.isConfirmed &&
        deleteConfig({
          params: { departmentId: row.departmentId, userType: row.userType }
        })
    );

  const rows = useMemo(() => data?.data?.data ?? [], [data]);

  const columns = useMemo(
    () => [
      {
        // Sizes are obeyed as given (`respectDeclaredSizes`): 40 holds a
        // three-digit SL after the cell's 5px padding each side; 130 keeps
        // "Configuration Type" on one line.
        header: 'SL',
        id: 'sl',
        size: 40,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (page - 1) * size + row.index + 1
      },
      {
        header: 'Configuration Type',
        accessorKey: 'userTypeName',
        size: 130,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <TypeBadge
            userType={row.original.userType}
            name={row.original.userTypeName}
          />
        )
      },
      // Department and Users & Sequence declare no `size`: with
      // `respectDeclaredSizes` they share whatever the sized columns leave,
      // by content, down to their `minSize` (then the table scrolls).
      {
        header: 'Department',
        accessorKey: 'departmentName',
        minSize: 140,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Users & Sequence',
        id: 'users',
        minSize: 360,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <ApprovalChain
            users={row.original.users}
            isApprover={row.original.userType === USER_TYPE.APPROVER}
          />
        )
      },
      {
        header: 'No. of Users',
        accessorKey: 'userCount',
        size: 110,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <CountBadge
            count={row.original.userCount ?? row.original.users?.length ?? 0}
          />
        )
      }
    ],
    [page, size]
  );

  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: setChainConfig,
      bgColor: 'btn-primary',
      tooltip: 'Who approves which amount',
      isShow: (row) => row?.original?.userType === USER_TYPE.APPROVER,
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: (row) =>
        navigate(`/${REQUISITION_CONFIG_UPDATE}`, { state: { data: row } }),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: () => true,
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: () => true,
      componentCode: AccountingComponentCode.Delete
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_CONFIG}
      />

      <div className="card">
        <CommonCardHeader
          title={REQUISITION_CONFIG}
          handleAdd={() => navigate(`/${REQUISITION_CONFIG_CREATE}`)}
          setSearchLayout={setSearchLayout}
          searchlayout={searchLayout}
          refetch={refetch}
          disabledFilter={!hasViewPermission}
          disabledAdd={!hasAddPermission}
          enableExport={hasDownloadPermission}
          handleExport={handleExport}
          excelIsLoading={isExporting}
        />

        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={searchFields}
            getSearchFieldsValue={setSearchValues}
            searchValues={searchValues}
            refetch={refetch}
          />
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={rows}
              isLoading={isLoading}
              actionIcons={actionIcons}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              totalPages={data?.data?.totalPages}
              totalRecords={data?.data?.totalRecords}
              isHeaderSticky
              respectDeclaredSizes
              showTableTools={false}
              testId="requisition-config-list"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>

      <ApprovalChainModal
        config={chainConfig}
        onClose={() => setChainConfig(null)}
      />
    </>
  );
};

export default Configuration;
