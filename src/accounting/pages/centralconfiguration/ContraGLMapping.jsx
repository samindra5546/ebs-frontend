// --- third-party packages ---
import { Fragment, useMemo } from 'react';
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

// Walks the chart-of-account tree and keeps every GL that has contra GLs mapped.
const collectMappedRows = (nodes = [], rows = []) => {
  nodes?.forEach((node) => {
    if (node?.mappedContraGL?.length > 0) {
      rows.push({
        id: node?.id,
        account: `${node?.accName} (${node?.accountNo})`,
        contraGLs: node.mappedContraGL
      });
    }
    collectMappedRows(node?.chartOfAccountTrees, rows);
  });
  return rows;
};

function ContraGLMapping() {
  const { hasViewPermission } = useAccessPermission();
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useGET(
    API.GetChartOfAccountTree,
    { isContraGL: true },
    hasViewPermission
  );

  const tableData = useMemo(() => collectMappedRows(data?.data), [data?.data]);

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
              canPaginate={false}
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
