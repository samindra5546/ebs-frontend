// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import {
  MdAdd,
  MdArrowForward,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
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
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

const USER_TYPE = { APPROVER: 1, NOTIFIER: 2 };

const TYPE_FILTER_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: String(USER_TYPE.APPROVER), label: 'Approver' },
  { value: String(USER_TYPE.NOTIFIER), label: 'Notifier' }
];

const chipStyle = {
  background: '#f5f5f5',
  color: '#000',
  fontWeight: 500
};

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

// Users in sequence order; approvers get an arrow between them (the order
// matters), notifiers are just a list.
const UsersCell = ({ row }) => {
  const users = [...(row.users ?? [])].sort(
    (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)
  );
  const isApprover = row.userType === USER_TYPE.APPROVER;

  return (
    <div className="d-flex flex-wrap align-items-center gap-1">
      {users.map((user, i) => (
        <React.Fragment key={user.id ?? user.userId}>
          {i > 0 && isApprover && (
            <MdArrowForward size={14} style={{ opacity: 0.5 }} />
          )}
          <span className="badge rounded-pill border-2" style={chipStyle}>
            {user.userName}
            {user.thresholdLabel && (
              <span style={{ opacity: 0.65, fontWeight: 400 }}>
                {' · '}
                {user.thresholdLabel}
              </span>
            )}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

const Configuration = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const navigate = useNavigate();

  const { REQUISITION_TITLE__TXT, REQUISITION_CONFIG } = BREADCRUMB_TEXT;

  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data, isLoading, refetch } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION_CONFIG}?PageNumber=${page}&PageSize=${size}`,
    isEnable: hasViewPermission
  });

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

  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).filter(
        (row) => !typeFilter || String(row.userType) === typeFilter
      ),
    [data, typeFilter]
  );

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        id: 'sl',
        size: 50,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (page - 1) * size + row.index + 1
      },
      {
        header: 'Configuration Type',
        accessorKey: 'userTypeName',
        size: 150,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <TypeBadge
            userType={row.original.userType}
            name={row.original.userTypeName}
          />
        )
      },
      {
        header: 'Department',
        accessorKey: 'departmentName',
        size: 220,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Users & Sequence',
        id: 'users',
        size: 600,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        cell: ({ row }) => <UsersCell row={row.original} />
      },
      {
        header: 'Users',
        accessorKey: 'userCount',
        size: 70,
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      }
    ],
    [page, size]
  );

  const actionIcons = [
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
        <div className="odoo-card-header" data-testid="card-header">
          <h4 className="odoo-card-title" data-testid="card-header-title">
            {REQUISITION_CONFIG}
          </h4>
          <div className="odoo-card-header-actions">
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by type">
              {TYPE_FILTER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {hasAddPermission && (
              <button
                type="button"
                className="btn btn-primary odoo-btn"
                data-testid="card-header-add"
                onClick={() => navigate(`/${REQUISITION_CONFIG_CREATE}`)}>
                <MdAdd size={18} aria-hidden="true" />
                <span>New</span>
              </button>
            )}
          </div>
        </div>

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
              showTableTools={false}
              testId="requisition-config-list"
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </>
  );
};

export default Configuration;
