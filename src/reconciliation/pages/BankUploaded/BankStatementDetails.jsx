// --- third-party packages ---
import { useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * Header facts, in reading order. `isCount` renders 0 as "0" - nothing
 * skipped is a result, not a missing value.
 */
const HEADER_ROWS = [
  { key: 'bankCode', label: 'Bank Code' },
  { key: 'bankName', label: 'Bank Name' },
  { key: 'fileName', label: 'File Name' },
  { key: 'statementDateFrom', label: 'Statement From', isDate: true },
  { key: 'statementDateTo', label: 'Statement To', isDate: true },
  { key: 'openingBalance', label: 'Opening Balance', isAmount: true },
  { key: 'closingBalance', label: 'Closing Balance', isAmount: true },
  { key: 'totalLinesImported', label: 'Lines Imported', isCount: true },
  { key: 'totalRowsSkipped', label: 'Rows Skipped', isCount: true },
  { key: 'createdDate', label: 'Uploaded At', isDateTime: true },
  { key: 'remarks', label: 'Remarks' }
];

/** Null in every sample so far - declared, but hidden until it carries data. */
const OPTIONAL_LINE_COLUMNS = ['secondaryDescription', 'chequeNumber'];

const renderHeaderValue = (
  header,
  { key, isDate, isDateTime, isAmount, isCount }
) => {
  const value = header?.[key];

  if (isDate) return value ? dateFormatter(value) : 'N/A';
  if (isDateTime) return value ? formatDateWithTime12H(value) : 'N/A';
  if (isAmount)
    return value === null || value === undefined || value === ''
      ? 'N/A'
      : amountFormatter(value);
  if (isCount)
    return typeof value === 'number' ? value.toLocaleString() : 'N/A';

  return value || 'N/A';
};

/** Right-aligned amount cell. The side with no movement reads 0.00. */
const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => amountFormatter(getValue()),
  meta: { align: 'right' },
  enableColumnFilter: false
});

/**
 * Bank Statement Details - route `bank-uploaded/:id/details`.
 *
 * Reads `BankStatementUpload/Lines?bankStatementUploadId={id}`, paged server
 * side. The upload's own header is NOT re-fetched - `BankStatementUpload/*`
 * has no `Get/{id}` - so it comes from the list row passed as router state,
 * and the card is simply left out when the page is opened without one (a
 * pasted link).
 */
const BankStatementDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  const { id } = useParams();
  const location = useLocation();

  const header = location.state?.upload ?? null;

  /**
   * Only the facts the source actually carries. The header arrives from two
   * places with different shapes - a `GetAll` row (from the list) or the
   * upload result (from Bank Reconciliation's summary card), which has no
   * bankName / createdDate / remarks. A key that is ABSENT is skipped rather
   * than shown as "N/A"; a key that is present but null still reads "N/A".
   */
  const headerRows = HEADER_ROWS.filter(
    (row) => header?.[row.key] !== undefined
  );

  const { TITLE_TEXT, BANK_UPLOADED_DETAILS, BANK_UPLOADED_LINES } =
    BREADCRUMB_TEXT.bankUploaded;

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);

  const { data, isFetching } = useGET(
    `${API.BANK_STATEMENT_UPLOAD_LINES}?pageNumber=${page}&pageSize=${size}`,
    { bankStatementUploadId: id },
    hasViewPermission && Boolean(id)
  );

  const lines = data?.data ?? null;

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
      {
        // The row in the SOURCE file - what a user cross-checks against the
        // statement itself, so it is kept beside the serial.
        header: 'Row No.',
        accessorKey: 'rowNumber',
        size: 80,
        enableColumnFilter: false
      },
      {
        header: 'Transaction Date',
        accessorKey: 'transactionDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Value Date',
        accessorKey: 'valueDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Description',
        accessorKey: 'description',
        size: 320,
        filterFn: 'customFilter'
      },
      {
        header: 'Secondary Description',
        accessorKey: 'secondaryDescription',
        size: 220,
        filterFn: 'customFilter'
      },
      {
        header: 'Reference',
        accessorKey: 'reference',
        filterFn: 'customFilter'
      },
      {
        header: 'Cheque No.',
        accessorKey: 'chequeNumber',
        filterFn: 'customFilter'
      },
      // Amounts arrive as STRINGS ("15800.00000"); amountFormatter parseFloats
      // them.
      amountColumn('Debit', 'debitAmount'),
      amountColumn('Credit', 'creditAmount'),
      amountColumn('Running Balance', 'runningBalance')
    ],
    [page, size]
  );

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_UPLOADED_DETAILS}
        // Back to the list it was opened from.
        isBack
      />

      {hasViewPermission ? (
        <>
          {header && (
            <div className="row">
              <div className="col-lg-12">
                <div className="card">
                  <div className="card-body">
                    <h4 className="card-title mb-3">{BANK_UPLOADED_DETAILS}</h4>

                    <div className="row g-2">
                      {headerRows.map((row) => (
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
          )}

          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-3">{BANK_UPLOADED_LINES}</h4>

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

export default BankStatementDetails;
