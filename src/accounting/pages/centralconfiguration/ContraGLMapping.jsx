// --- third-party packages ---
import { Fragment, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.glModule;

const columns = [
  {
    header: 'Account',
    accessorKey: 'account',
    size: 200,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Branch',
    accessorKey: 'branchCode',
    size: 100,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  {
    header: 'Mapped Contra GLs',
    accessorKey: 'contraGLs',
    size: 500,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    cell: ({ getValue }) => (
      <div className="d-flex flex-wrap gap-1">
        {(getValue() || []).map((contra) => (
          <span
            key={contra?.id ?? contra?.accountNo}
            className="badge rounded-pill border-2"
            style={{ background: '#f5f5f5', color: '#000' }}>
            {contra?.accName} ({contra?.accountNo})
          </span>
        ))}
      </div>
    )
  }
];

// The API already returns one row per normal GL with its `contraGls` nested.
const toTableRows = (items = []) =>
  items?.map((item) => ({
    id: item?.normalGlId,
    account: `${item?.normalGlName} (${item?.normalGlNo})`,
    branchCode: item?.branchCode,
    contraGLs: (item?.contraGls ?? []).map((contra) => ({
      id: contra?.contraGlId,
      accountNo: contra?.contraGlNo,
      accName: contra?.contraGlName
    }))
  }));

function ContraGLMapping() {
  const { hasViewPermission } = useAccessPermission();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const { data, isLoading, refetch } = useGET(
    `${API.GetPaginatedContraGls}?PageNumber=${page}&PageSize=${size}`,
    null,
    hasViewPermission
  );

  const tableData = useMemo(
    () => toTableRows(data?.data?.data),
    [data?.data?.data]
  );

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu="Contra GL Mapping"
      />

      <div className="card">
        <CommonCardHeader
          title="Contra GL Mapping"
          refetch={refetch}
          handleAdd={() => navigate('/contra-gl-mapping/create')}
          disabledFilter
        />

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={columns}
              data={tableData}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              totalPages={data?.data?.totalPages}
              totalRecords={data?.data?.totalRecords}
              isLoading={isLoading}
              isHeaderSticky
              showTableTools={false}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </Fragment>
  );
}

export default ContraGLMapping;
