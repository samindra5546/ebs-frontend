// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdEdit, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import useGET from '@reconciliation/hooks/use-get.hook';
import useLazyGet from '@reconciliation/hooks/use-lazy-get.hook';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

export const FormatStatusBadge = ({ isActive }) => (
  <span
    className={`odoo-badge ${isActive ? 'odoo-badge--success' : 'odoo-badge--muted'}`}>
    {isActive ? 'Active' : 'Inactive'}
  </span>
);

const identity = (row) => row;

const FormatViewModal = ({
  title,
  getEndpoint,
  format,
  toViewRows,
  onClose
}) => {
  const { data, isLoading, error, refetch } = useLazyGet(
    `${getEndpoint}/${format?.id}`,
    format?.id
  );
  const details = data?.data;

  const renderBody = () => {
    if (isLoading) return <Loading />;
    if (!details)
      return (
        <div className="text-danger fs-12">
          {error?.message || 'The format could not be loaded.'}{' '}
          <Button
            type="button"
            variant="link"
            size="sm"
            className="p-0 align-baseline"
            onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      );
    return (
      <>
        <div className="row g-3">
          {toViewRows(details).map((row) => (
            <div className="col-6 col-md-4" key={row.label}>
              <div className="text-muted fs-12">{row.label}</div>
              <div className="fw-semibold text-break">{row.value || '-'}</div>
            </div>
          ))}
        </div>
        <div className="d-flex flex-wrap gap-3 text-muted fs-12 mt-3">
          {details?.createdDate && (
            <span>Created {formatDateWithTime12H(details.createdDate)}</span>
          )}
          {details?.modifiedDate && (
            <span>
              Last modified {formatDateWithTime12H(details.modifiedDate)}
            </span>
          )}
        </div>
      </>
    );
  };

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title={title}
      showCloseButton={true}
      closeOnEscape={true}>
      {renderBody()}
    </CommonModal>
  );
};

const FormatListPage = ({
  breadcrumb,
  listEndpoint,
  getEndpoint,
  basePath,
  columns,
  searchFields,
  baseParams,
  toRow = identity,
  toViewRows,
  optionalColumns = []
}) => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();
  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [viewing, setViewing] = useState(null);

  const { data, isFetching, refetch } = useGET(
    `${listEndpoint}?pageNumber=${page}&pageSize=${size}`,
    { ...baseParams, ...searchValues },
    hasViewPermission
  );

  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).map((row) => ({
        ...toRow(row),
        statusName: row?.isActive ? 'Active' : 'Inactive'
      })),
    [data, toRow]
  );

  const tableColumns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      ...columns,
      {
        header: 'Last Modified',
        accessorKey: 'modifiedDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Status',
        accessorKey: 'statusName',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <FormatStatusBadge isActive={row.original?.isActive} />
        ),
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      }
    ],
    [columns, page, size]
  );

  const handleSearchFieldsValue = (values) => {
    const next = withoutEmptyValues(values);
    if (typeof next.search === 'string') {
      next.search = next.search.trim();
      if (!next.search) delete next.search;
    }
    if (JSON.stringify(next) === JSON.stringify(searchValues)) return;
    setPage(1);
    setSearchValues(next);
  };

  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: (item) => item?.id && setViewing(item),
      bgColor: 'btn-info',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdEdit color="white" size={16} />,
      handler: (item) => item?.id && navigate(`${basePath}/${item.id}/edit`),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={breadcrumb.TITLE_TEXT}
        activeMenu={breadcrumb.PAGE_TITLE}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={breadcrumb.LIST}
              handleAdd={() => navigate(`${basePath}/create`)}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <DataTable
                  columns={tableColumns}
                  data={rows}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isFetching}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  actionIcons={actionIcons}
                  defaultHiddenColumns={optionalColumns}
                  isActionSticky={true}
                  isHeaderSticky={true}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      {viewing && (
        <FormatViewModal
          title={breadcrumb.PAGE_TITLE}
          getEndpoint={getEndpoint}
          format={viewing}
          toViewRows={toViewRows}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
};

export default FormatListPage;
