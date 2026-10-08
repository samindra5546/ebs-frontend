// --- third-party packages ---
import { useState } from 'react';
import { FaPlay } from 'react-icons/fa';
import { MdCheckCircle, MdError, MdUploadFile } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @revenue module ---
import { API } from '@revenue/api/endPoint';
import StatusPill, { importStatusTone } from '@revenue/components/StatusPill';
import useGET from '@revenue/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@revenue/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import LoadingButton from '@accounting/components/common/LoadingButton';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';

const { TITLE_TEXT, DATA_UPLOAD_TITLE_TEXT, DATA_UPLOAD_LIST } =
  BREADCRUMB_TEXT.dataUpload;

// "salesStatement" -> "Sales Statement"
const humanize = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();

// Column headers come from the response's own keys; only the ones whose
// display name differs from the humanized key are listed here.
const COLUMN_LABELS = { documentNumber: 'Voucher Number' };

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

const headings = [
  { label: 'File Name', key: 'fileName', className: 'text-center' },
  { label: 'Type', key: 'type', className: 'text-center' },
  {
    label: 'Status',
    key: 'status',
    className: 'text-center',
    render: (value) => (
      <StatusPill tone={importStatusTone(value)}>{value}</StatusPill>
    )
  },
  { label: 'Status Message', key: 'statusMessage', className: 'text-center' },
  {
    label: 'Upload Date',
    key: 'uploadDate',
    className: 'text-center',
    render: (value) => formatDateWithTime12H(value)
  }
];

const Revenue = () => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  // `{ message, failed, steps }` once the process has answered, else null.
  const [processResult, setProcessResult] = useState(null);

  // Server-paged, same envelope as the other paged lists (Fiscal Year, Asset
  // Allocation): the body is `{ statusCode, message, data: { totalRecords,
  // currentPageNumber, pageSize, totalPages, hasNextPage, hasPreviousPage,
  // data: [...] } }`. CommonTable is given the INNER `data` - the one holding
  // the rows and `totalPages` - and `data` itself is `undefined` while the next
  // page loads, hence the optional chaining at the call site.
  const { data, isFetching, refetch } = useGET(
    `${API.IMPORT_FILE_LIST}?PageNumber=${page}&PageSize=${size}`,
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

  /**
   * Everything the process answers goes to the result modal (no toasts): the
   * overall message plus every step's own status, message and rows. The icon
   * and colours follow the response's statusCodes. `refetch`
   * resolves rather than throws, so a failure arrives as `isError`; useGET
   * keeps the error body on `error.body`, so a failed run still shows its
   * per-step results. The list is refetched either way, since a partly
   * successful run still changes the status of the rows it picked up.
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

      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={DATA_UPLOAD_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DATA_UPLOAD_LIST}
              refetch={refetch}
              // No filter panel or Add on this screen yet; without
              // `disabledAdd` the header renders an Add button whose
              // `handleAdd` is undefined and throws on click.
              disabledFilter={true}
              disabledAdd={true}
            />

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  {/* Add Files is the one primary action, same rule as the
                      card header. Run does nothing yet. */}
                  <div className="d-flex justify-content-end gap-2 mb-3">
                    <button
                      type="button"
                      // Absolute: these routes are mounted at `path: ''`, so a
                      // relative navigate would not resolve under /revenue.
                      onClick={() => navigate('/revenue/add-files')}
                      className="btn btn-primary odoo-btn d-inline-flex align-items-center gap-1">
                      <MdUploadFile size={18} />
                      Add Files
                    </button>
                    {/* Same markup as Depreciation & Amortization's Run Now. */}
                    <LoadingButton
                      text="Run"
                      onClick={handleRun}
                      isLoading={running}
                      showChildrenWhileLoading>
                      {!running && <FaPlay className="p-0 font-bold" size={14} />}
                      <span className={running ? '' : 'ms-2'}>Run</span>
                    </LoadingButton>
                  </div>

                  <CommonTable
                    headings={headings}
                    data={data?.data}
                    isLoading={isFetching}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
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
};

export default Revenue;
