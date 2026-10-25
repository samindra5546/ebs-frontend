// --- third-party packages ---
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * Header facts, in reading order.
 *
 * `isCount` renders 0 as "0" rather than a dash - a zero here is a real
 * result ("nothing was skipped"), not a missing value.
 */
const HEADER_ROWS = [
  { key: 'supplierCode', label: 'Supplier' },
  { key: 'fileName', label: 'File Name' },
  { key: 'issueDateFrom', label: 'Issue Date From', isDate: true },
  { key: 'issueDateTo', label: 'Issue Date To', isDate: true },
  { key: 'totalRowsRead', label: 'Rows Read', isCount: true },
  { key: 'totalLinesImported', label: 'Lines Imported', isCount: true },
  // { key: 'totalRowsSkipped', label: 'Rows Skipped', isCount: true },
  { key: 'createdDate', label: 'Uploaded At', isDate: true },
  { key: 'remarks', label: 'Remarks' }
];

/**
 * Columns whose values are null in every sample so far (`tripType`, `route`,
 * `description`).
 *
 * Declared but hidden rather than omitted: the fields exist on the contract,
 * so a user can reveal them from the table's settings panel once the backend
 * starts populating them - without a code change, and without three empty
 * columns crowding the ones that carry data today.
 */
const OPTIONAL_LINE_COLUMNS = ['tripType', 'route', 'description'];

const renderHeaderValue = (header, { key, isDate, isCount }) => {
  const value = header?.[key];

  if (isDate) return value ? dateFormatter(value) : 'N/A';
  if (isCount)
    return typeof value === 'number' ? value.toLocaleString() : 'N/A';

  return value || 'N/A';
};

/**
 * Statement Details - route `supplier-uploaded/:id/details`.
 *
 * Reads `StatementUpload/Get/{id}`, whose response is two parts: a `header`
 * (the upload itself) and `lines` (the imported tickets, with their own paging
 * envelope). The header renders as a fact list, the lines as the table.
 */
const StatementUploadDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  const { id } = useParams();

  const { TITLE_TEXT, SUPPLIER_UPLOADED_DETAILS, SUPPLIER_UPLOADED_LINES } =
    BREADCRUMB_TEXT.supplierUploaded;

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);

  /**
   * Paging is part of THIS request, not client-side slicing - the response's
   * `lines` carries its own `totalPages`/`totalRecords`, so each page change
   * is a refetch. The id is a path segment; the paging goes on as query.
   */
  const { data, isFetching } = useGET(
    `${API.STATEMENT_UPLOAD_GET}/${id}?pageNumber=${page}&pageSize=${size}`,
    null,
    hasViewPermission && Boolean(id)
  );

  const header = data?.data?.header ?? null;
  const lines = data?.data?.lines ?? null;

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
      },
      { header: 'PNR', accessorKey: 'pnr', filterFn: 'customFilter' },
      {
        header: 'Ticket Number',
        accessorKey: 'ticketNumber',
        filterFn: 'customFilter'
      },
      {
        header: 'Passenger Name',
        accessorKey: 'passengerName',
        size: 220,
        filterFn: 'customFilter'
      },
      {
        header: 'Issue Date',
        accessorKey: 'issueDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      // `lineType` and `ticketStatus` arrive as ints with no accompanying
      // name field, so the raw value is shown. Map them here once the enum
      // members are known.
      {
        header: 'Line Type',
        accessorKey: 'lineType',
        enableColumnFilter: false
      },
      {
        header: 'Ticket Status',
        accessorKey: 'ticketStatus',
        enableColumnFilter: false
      },
      // Amounts arrive as STRINGS ("47783.00000"); amountFormatter parseFloats
      // them. `commission` is legitimately negative, so it is formatted as-is
      // rather than through Math.abs - the sign is the information.
      {
        header: 'Base Fare',
        accessorKey: 'baseFare',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Tax',
        accessorKey: 'tax',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Commission',
        accessorKey: 'commission',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Penalty',
        accessorKey: 'penalty',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Net Amount',
        accessorKey: 'netAmount',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Trip Type',
        accessorKey: 'tripType',
        enableColumnFilter: false
      },
      { header: 'Route', accessorKey: 'route', enableColumnFilter: false },
      {
        header: 'Description',
        accessorKey: 'description',
        enableColumnFilter: false
      },
      {
        header: 'Reconciled',
        accessorKey: 'isReconciled',
        cell: ({ getValue }) => (getValue() ? '🟢 Yes' : '🔴 No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      }
    ],
    [page, size]
  );

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={SUPPLIER_UPLOADED_DETAILS}
        // Back to the list it was opened from.
        isBack
      />

      {hasViewPermission ? (
        <>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-3">
                    {SUPPLIER_UPLOADED_DETAILS}
                  </h4>

                  <div className="row g-2">
                    {HEADER_ROWS.map((row) => (
                      <div className="col-12 col-md-6 col-xl-4" key={row.key}>
                        <div className="d-flex gap-2">
                          <span className="fw-bold">{row.label}:</span>
                          <span className="text-break">
                            {renderHeaderValue(header, row)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-3">{SUPPLIER_UPLOADED_LINES}</h4>

                  <DataTable
                    columns={columns}
                    data={lines?.data ?? []}
                    page={page}
                    size={size}
                    setPage={setPage}
                    setSize={setSize}
                    isLoading={isFetching}
                    totalPages={lines?.totalPages}
                    totalRecords={lines?.totalRecords}
                    defaultHiddenColumns={OPTIONAL_LINE_COLUMNS}
                    isHeaderSticky={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <UnauthorizedError />
      )}
    </>
  );
};

export default StatementUploadDetails;
