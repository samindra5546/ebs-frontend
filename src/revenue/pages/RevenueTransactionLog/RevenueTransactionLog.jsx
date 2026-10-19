// --- third-party packages ---
import { useMemo, useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import { MdCheckCircle, MdError } from 'react-icons/md';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import MultiFileDownloadButton from '@revenue/components/MultiFileDownloadButton';
import StatusPill, { importStatusTone } from '@revenue/components/StatusPill';
import useGET from '@revenue/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import LoadingButton from '@accounting/components/common/LoadingButton';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import formatDate from '@accounting/utils/formatDate';

const { TITLE_TEXT, TRANSACTION_LOG_TITLE_TEXT } =
  BREADCRUMB_TEXT.transactionLog;

// "salesStatement" -> "Sales Statement"
const humanize = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();

// Column headers come from the response's own keys; only the ones whose
// display name differs from the humanized key are listed here.
const COLUMN_LABELS = { documentNumber: 'Voucher Number' };

// Where a batch code leads, and the key its filters travel under there.
const BATCH_VOUCHER_LIST_PATH = '/batch-voucher-list';
const BATCH_VOUCHER_LIST_FILTER_KEY = 'batchVoucherListFilter';

// Table cells are nowrap, so a long file name or batch code would stretch its
// column (and the table) past the card. These two wrap anywhere instead.
const WRAP_CELL_STYLE = { whiteSpace: 'normal', overflowWrap: 'anywhere' };

const columnLabel = (key) => COLUMN_LABELS[key] ?? humanize(key);

const cellText = (value) =>
  value !== null && typeof value === 'object'
    ? JSON.stringify(value)
    : String(value ?? '');

const isFailed = (statusCode) => Number(statusCode) >= 400;

/**
 * Everything on the result modal comes from the response: nothing is worded
 * here except the step titles, which are the response's own keys. The process
 * answers per STEP (capping, salesStatement, ...), each `{ statusCode,
 * message, data }`, so one step can fail while another succeeds. Steps are read
 * generically from the response's `data` (or from the body itself, when the
 * steps sit at the top level), so a new step shows up with no change here.
 */
const extractSteps = (body) => {
  const source =
    body?.data && typeof body.data === 'object' && !Array.isArray(body.data)
      ? body.data
      : body;

  return Object.entries(source ?? {})
    .filter(
      ([, value]) =>
        value &&
        typeof value === 'object' &&
        ('statusCode' in value || 'message' in value)
    )
    .map(([key, value]) => ({
      key,
      title: humanize(key),
      statusCode: value.statusCode,
      message: value.message,
      failed: isFailed(value.statusCode),
      // `data` may be a list, one object, or null (e.g. on a failed step).
      rows: Array.isArray(value.data)
        ? value.data
        : value.data && typeof value.data === 'object'
          ? [value.data]
          : []
    }));
};

const ProcessStep = ({ step }) => {
  const columns = [...new Set(step.rows.flatMap((row) => Object.keys(row)))];
  const tone = step.failed ? 'text-danger' : 'text-success';

  return (
    <div className="border rounded p-3 mb-3">
      <strong>{step.title}</strong>
      {step.message && <div className={tone}>{step.message}</div>}

      {columns.length > 0 && (
        <table className="table table-bordered table-sm mt-2 mb-0">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{columnLabel(column)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.rows.map((row, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column}>{cellText(row[column])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// Every column is display-only: the server pages the log, so sorting and
// filtering a single page client-side would only mislead.
const plainColumn = (header, accessorKey, extra = {}) => ({
  header,
  accessorKey,
  enableSorting: false,
  enableGlobalFilter: false,
  enableColumnFilter: false,
  ...extra
});

function RevenueTransactionLog() {
  const { hasViewPermission } = useAccessPermission();
  const { isActionValidForUser } = useUserContext();
  const {
    myFilters,
    rowIdentity: comeBackRowId,
    navigateTo
  } = useReportNavigation('revenueTransactionLogFilter');

  // Page and size are restored when coming back from the batch voucher list.
  const [page, setPage] = useState(myFilters?.page ?? 1);
  const [size, setSize] = useState(myFilters?.size ?? 20);
  // `{ message, failed, steps }` once the process has answered, else null.
  const [processResult, setProcessResult] = useState(null);

  // Server-paged: the body is `{ statusCode, message, data: { totalRecords,
  // currentPageNumber, pageSize, totalPages, hasNextPage, hasPreviousPage,
  // data: [...] } }`. DataTable is given the INNER `data` - the one holding
  // the rows and `totalPages` - and `data` itself is `undefined` while the next
  // page loads, hence the optional chaining at the call site.
  const { data, isFetching, refetch } = useGET(
    `${API.PROCESS_LOGS}?PageNumber=${page}&PageSize=${size}`,
    null,
    hasViewPermission
  );

  // ProcessAll is a GET, but it is an ACTION, not data to display: the
  // condition is `false` so it never fires on mount, and the Run button calls
  // its `refetch` to trigger it. `isFetching` (not `isLoading`, which stays true
  // forever for a disabled query) is the in-flight flag.
  const { refetch: runProcess, isFetching: running } = useGET(
    API.PROCESS_ALL,
    null,
    false
  );

  // Same check AuthorizedOutlet applies, so a batch code never leads to the
  // Unauthorized page: without the menu it stays plain text.
  const canOpenBatchVouchers = isActionValidForUser(BATCH_VOUCHER_LIST_PATH);

  // The batch list filters by batch code over the batch's own transaction date
  // (from = to), and its search runs on arrival.
  const openBatchVouchers = (item) => {
    const day = formatDate(item?.transactionDate);
    navigateTo(BATCH_VOUCHER_LIST_PATH, {
      targetFilterKey: BATCH_VOUCHER_LIST_FILTER_KEY,
      targetFilters: { batchCode: item?.batchCode, fromDate: day, toDate: day },
      selfFilters: { page, size },
      selfRowIdentity: item?.id
    });
  };

  const columns = useMemo(
    () => [
      // Not in the response yet: shows "-" until the API sends `fileName`.
      plainColumn('File Name', 'fileName', {
        size: 140,
        cell: ({ getValue }) => (
          <span style={WRAP_CELL_STYLE}>{getValue() || '-'}</span>
        )
      }),
      plainColumn('Batch Code', 'batchCode', {
        size: 130,
        cell: ({ getValue, row }) =>
          canOpenBatchVouchers && getValue() ? (
            <button
              type="button"
              className="btn btn-link p-0 text-start"
              style={WRAP_CELL_STYLE}
              onClick={() => openBatchVouchers(row.original)}>
              {getValue()}
            </button>
          ) : (
            <span style={WRAP_CELL_STYLE}>{getValue()}</span>
          )
      }),
      plainColumn('Type', 'type', { size: 90 }),
      plainColumn('Status', 'status', {
        size: 100,
        cell: ({ getValue }) => (
          <StatusPill tone={importStatusTone(getValue())}>
            {getValue()}
          </StatusPill>
        )
      }),
      plainColumn('Process Date', 'processDate', {
        size: 150,
        cell: ({ getValue }) => formatDateWithTime12H(getValue())
      }),
      plainColumn('Transaction Date', 'transactionDate', {
        size: 150,
        cell: ({ getValue }) =>
          getValue() ? formatDateWithTime12H(getValue()) : '-'
      }),
      {
        header: 'File Download',
        id: 'download',
        size: 110,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        cell: ({ row }) => (
          <MultiFileDownloadButton
            s3Path={row.original?.s3Path}
            fileName={row.original?.fileName}
          />
        )
      },
      {
        header: 'Error Log Download',
        id: 'failedDownload',
        size: 140,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        // Disabled by the button itself while `errorFileS3Path` is null/empty.
        cell: ({ row }) => (
          <MultiFileDownloadButton s3Path={row.original?.errorFileS3Path} />
        )
      }
    ],
    [canOpenBatchVouchers, page, size]
  );

  /**
   * Everything the process answers goes to the result modal (no toasts): the
   * overall message plus every step's own status, message and rows. The icon
   * and colours follow the response's statusCodes. `refetch`
   * resolves rather than throws, so a failure arrives as `isError`; useGET
   * keeps the error body on `error.body`, so a failed run still shows its
   * per-step results. The log is refetched either way, since a partly
   * successful run still writes log entries.
   */
  const handleRun = async () => {
    const { data: response, isError, error } = await runProcess();
    const body = isError ? error?.body : response;
    const steps = extractSteps(body);

    setProcessResult({
      message: body?.message || error?.message,
      steps,
      failed:
        isError || isFailed(body?.statusCode) || steps.some((s) => s.failed)
    });
    refetch();
  };

  return (
    <>
      <CommonModal
        show={!!processResult}
        onClose={() => setProcessResult(null)}
        closeOnEscape
        showCloseButton
        size="lg">
        {/* Confirmation-style header: icon + the API's own message. */}
        <div className="text-center mb-4">
          {processResult?.failed ? (
            <MdError size={56} className="text-danger mb-2" />
          ) : (
            <MdCheckCircle size={56} className="text-success mb-2" />
          )}
          <h5 className="mb-0">{processResult?.message}</h5>
        </div>
        {processResult?.steps.map((step) => (
          <ProcessStep key={step.key} step={step} />
        ))}
      </CommonModal>

      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={TRANSACTION_LOG_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={TRANSACTION_LOG_TITLE_TEXT}
              refetch={refetch}
              // No filter panel or Add on this screen; without `disabledAdd`
              // the header renders an Add button whose `handleAdd` is
              // undefined and throws on click.
              disabledFilter={true}
              disabledAdd={true}
            />

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  <div className="d-flex justify-content-end gap-2 mb-3">
                    {/* Same markup as Depreciation & Amortization's Run Now. */}
                    <LoadingButton
                      text="Run"
                      onClick={handleRun}
                      isLoading={running}
                      showChildrenWhileLoading>
                      {!running && (
                        <FaPlay className="p-0 font-bold" size={14} />
                      )}
                      <span className={running ? '' : 'ms-2'}>Run</span>
                    </LoadingButton>
                  </div>

                  <DataTable
                    columns={columns}
                    data={data?.data?.data ?? []}
                    isLoading={isFetching}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    totalPages={data?.data?.totalPages}
                    totalRecords={data?.data?.totalRecords}
                    isHeaderSticky
                    showTableTools={false}
                    {...(comeBackRowId
                      ? { highlightValue: comeBackRowId, highlightKey: 'id' }
                      : null)}
                  />
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default RevenueTransactionLog;
