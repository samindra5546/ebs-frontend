// --- third-party packages ---
import { useMemo, useState } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import PageTitle from '@/flight/components/SharedLayouts/PageTitle';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * OTA Reconciliation - route `ota-reconciliation`.
 *
 * The module's first screen, and the shape the rest should follow: read
 * through the reconciliation service's own hooks/axios instance, but render
 * with the shared accounting UI building blocks (DataTable,
 * CommonCardHeader, ...) exactly as the asset module does - those are
 * presentational and carry no base URL of their own.
 *
 * The list query is gated on `hasViewPermission`, so nothing is fetched for a
 * user who cannot see it. `useAccessPermission` allows everything while a menu
 * has no componentCodes assigned yet (the deployment-transition fallback), so
 * this is safe before permissions are configured - see
 * .claude/memory/permission-fallback-exceptions.md.
 */
const OTAreconciliation = () => {
  const { hasViewPermission } = useAccessPermission();

  const { TITLE_TEXT, OTA_RECONCILIATION_TITLE_TEXT, OTA_RECONCILIATION_LIST } =
    BREADCRUMB_TEXT.otaReconciliation;

  const [searchLayout, setSearchLayout] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data, isFetching, refetch } = useGET(
    `${API.OTA_RECONCILIATION_LIST}?PageNumber=${page}&PageSize=${size}`,
    null,
    hasViewPermission
  );

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      }
    ],
    [page, size]
  );

  return (
    <>
      <PageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={OTA_RECONCILIATION_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={OTA_RECONCILIATION_LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              // No Add yet - without this the header renders an Add button
              // whose `handleAdd` is undefined and throws on click.
              disabledAdd={true}
            />

            <div className="card-body">
              {hasViewPermission ? (
                <DataTable
                  columns={columns}
                  data={data?.data?.data ?? []}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isFetching}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  isHeaderSticky={true}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OTAreconciliation;
