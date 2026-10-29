// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdCancel, MdDownload, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ReasonActionModal from '@reconciliation/components/ReasonActionModal';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  isCancelBlocked
  // noteStyle - only the Delete help note below used it; commented out with
  // it 2026-10-25 (user).
} from '@reconciliation/Utils/cancelBlocked';
import {
  datePickerFieldNames,
  formatDateParams
} from '@reconciliation/Utils/dateParams';
import downloadStatement from '@reconciliation/Utils/downloadStatement';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';
import { RESOLVE_PANEL_STYLE } from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import { notifyError } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/** Null in every sample so far - declared, but hidden until it carries data. */
const OPTIONAL_COLUMNS = ['remarks', 'totalLinesImported', 'createdDate'];

/**
 * Which statement the Delete modal is about, from its list row - file, bank,
 * period and upload time - so the reason is given for the right one.
 */
const UploadToDelete = ({ upload }) => {
  const bank = [upload?.bankName, upload?.bankCode && `(${upload.bankCode})`]
    .filter(Boolean)
    .join(' ');
  const period = [upload?.statementDateFrom, upload?.statementDateTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join(' to ');

  return (
    <>
      <div
        className="rounded p-2 mb-2"
        style={RESOLVE_PANEL_STYLE}
        data-testid="bank-upload-delete-summary">
        <div className="fw-semibold text-break">
          {upload?.fileName || 'Bank statement'}
        </div>
        <div className="text-muted">
          {[bank, period].filter(Boolean).join(' · ')}
        </div>
        {upload?.createdDate && (
          <div className="text-muted">
            Uploaded {formatDateWithTime12H(upload.createdDate)}
          </div>
        )}
      </div>
      This statement will be deleted. Uploading it again is the only way back.
    </>
  );
};

/**
 * Bank Uploaded Statements - route `bank-uploaded`.
 *
 * Reads `BankStatementUpload/GetAll` - bankAccountId, bankCode, from, to,
 * pageNumber, pageSize. `CommonFilterFields` passes each field's `name`
 * straight through as a request param, so the field names below are WIRE
 * names (bound case-insensitively by ASP.NET Core).
 *
 * Row actions: View, Download, and Delete (2026-10-12) - which asks for a
 * mandatory reason and sends `BankStatementUpload/Cancel`. The backend calls
 * it Cancel; it deletes the upload. Disabled on a row the backend will not
 * cancel (`isCancelBlocked`) - one a run still uses (`runId`). `runId` alone
 * does not disable it: whether a cancelled run still blocks is the backend's
 * call, via `canCancel` / `cancelBlockedReason`.
 */
const BankUploaded = () => {
  const { hasViewPermission, hasDeletePermission, hasDownloadPermission } =
    useAccessPermission();

  const navigate = useNavigate();

  const { TITLE_TEXT, BANK_UPLOADED_TITLE_TEXT, BANK_UPLOADED_LIST } =
    BREADCRUMB_TEXT.bankUploaded;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // While a filter is active the request must start from page 1 - otherwise a
  // narrowed result set is read from whatever page the user was on.
  const isSearching = useIsSearching(searchValues);

  const { data, isFetching, refetch } = useGET(
    `${API.BANK_STATEMENT_UPLOAD_LIST}?pageNumber=${isSearching ? 1 : page}&pageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Only needed by the filter panel, so only fetched while it is open.
  const { bankAccountOptions } = useBankAccountOptions(
    hasViewPermission && searchLayout
  );

  // `detectedFileKind` arrives as a bare int; this names it.
  const { data: fileKindsResponse } = useGET(
    API.BANK_RECON_ENUM_FILE_KINDS,
    null,
    hasViewPermission,
    ENUM_QUERY_OPTIONS
  );

  const fileKindNames = useMemo(
    () => toEnumNameMap(toEnumOptions(fileKindsResponse)),
    [fileKindsResponse]
  );

  /**
   * The page's rows with `fileKindName` resolved from `detectedFileKind` (a
   * bare int). Resolved into the DATA rather than in a cell renderer so
   * sorting and the global search work on the name the user sees, and so a
   * late-arriving enum still refreshes TanStack Table's cached row values -
   * it only recomputes those when the data array changes. Falls back to the
   * raw int while the enum is in flight.
   */
  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).map((row) => ({
        ...row,
        fileKindName:
          fileKindNames.get(String(row?.detectedFileKind)) ??
          row?.detectedFileKind ??
          '',
        // The account's GL as "Name (Code)", the app's GL label (user,
        // 2026-10-25) - a plain field, so search and the column filter work
        // on what is shown.
        bankGlLabel: [row?.bankGlName, row?.glCode ? `(${row.glCode})` : '']
          .filter(Boolean)
          .join(' ')
      })),
    [data, fileKindNames]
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
      },
      // {
      //   header: 'Bank Code',
      //   accessorKey: 'bankCode',
      //   filterFn: 'customFilter'
      // },
      {
        header: 'Bank Name',
        accessorKey: 'bankName',
        size: 200,
        filterFn: 'customFilter'
      },
      {
        // `bankGlName` + `glCode` from GetAll (2026-10-25).
        header: 'Bank GL',
        accessorKey: 'bankGlLabel',
        size: 260,
        filterFn: 'customFilter'
      },
      {
        header: 'File Name',
        accessorKey: 'fileName',
        filterFn: 'customFilter'
      },
      {
        header: 'File Type',
        accessorKey: 'fileKindName',
        filterFn: 'customFilter'
      },
      {
        header: 'From',
        accessorKey: 'statementDateFrom',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'To',
        accessorKey: 'statementDateTo',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      // Balances arrive as STRINGS ("7762014.02000"); amountFormatter
      // parseFloats them.
      {
        header: 'Statement Opening Balance',
        accessorKey: 'openingBalance',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false,
        size: 260
      },
      {
        header: 'Statement Closing Balance',
        accessorKey: 'closingBalance',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: { align: 'right' },
        enableColumnFilter: false,
        size: 260
      },
      {
        header: 'Total Imported Lines',
        accessorKey: 'totalLinesImported',
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      // {
      //   header: 'Rows Skipped',
      //   accessorKey: 'totalRowsSkipped',
      //   meta: { align: 'right' },
      //   enableColumnFilter: false
      // },
      {
        header: 'Remarks',
        accessorKey: 'remarks',
        enableColumnFilter: false
      },
      {
        header: 'Uploaded At',
        accessorKey: 'createdDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      }
    ],
    [page, size]
  );

  const searchFields = useMemo(
    () => [
      {
        label: 'Bank Account',
        name: 'bankAccountId',
        // `isSearchable` (not type: 'searchableDropdown') is what
        // CommonFilterFields recognises for a react-select filter.
        isSearchable: true,
        options: bankAccountOptions,
        dataLabel: 'name',
        dataValue: 'id'
      },
      {
        label: 'Bank Code',
        name: 'bankCode',
        type: 'text',
        placeholder: 'e.g. DBBL'
      },
      {
        label: 'From Date',
        name: 'from',
        type: 'datePicker',
        // CommonFilterFields' built-in `date` branch passes this; routing a
        // `datePicker` through the generic branch does not, so it is set here.
        canEdit: true
      },
      {
        label: 'To Date',
        name: 'to',
        type: 'datePicker',
        canEdit: true
      }
    ],
    [bankAccountOptions]
  );

  const dateParamKeys = useMemo(
    () => datePickerFieldNames(searchFields),
    [searchFields]
  );

  const handleSearchFieldsValue = (values) => {
    const next = formatDateParams(values, dateParamKeys);
    // Free text: trim, and drop it entirely when only whitespace was typed.
    if (typeof next.bankCode === 'string') {
      next.bankCode = next.bankCode.trim();
      if (!next.bankCode) delete next.bankCode;
    }
    setSearchValues(next);
  };

  // Tracked per row so only the row being fetched shows as busy.
  const [downloadingId, setDownloadingId] = useState(null);

  /**
   * A direct blob fetch, not a mutation - nothing to cache or invalidate.
   * Goes through `downloadStatement`, which attaches the Bearer token an
   * `<a href>` could not.
   */
  const handleDownload = async (item) => {
    if (!item?.id) return;

    setDownloadingId(item.id);
    try {
      await downloadStatement({
        url: `${API.BANK_STATEMENT_DOWNLOAD}/${item.id}`,
        fallbackFileName: item?.fileName
      });
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Could not download the statement'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  /**
   * The id is a PATH segment, so the route is built absolutely -
   * reconciliation routes mount at `path: ''`, where a relative `navigate`
   * would resolve against the app root.
   *
   * The row travels as router state: `BankStatementUpload/*` has no
   * `Get/{id}`, so this is the only way the details page can show the
   * upload's own header (file, period, balances). It survives a refresh, since
   * the browser keeps `location.state` in history.
   */
  const handleView = (item) => {
    if (!item?.id) return;
    navigate(`/bank-uploaded/${item.id}/details`, { state: { upload: item } });
  };

  /** The row whose Delete modal is open; null while none is. */
  const [deletingUpload, setDeletingUpload] = useState(null);

  const handleDelete = (item) => {
    if (!item?.id || isCancelBlocked(item)) return;
    setDeletingUpload(item);
  };

  /**
   * The deleted row was the last one on its page: step back a page, which
   * refetches by itself - refetching the same page would show an empty table.
   * Not while a filter is on, since the request is then pinned to page 1 and
   * changing `page` would fetch nothing.
   */
  const handleDeleted = () => {
    if (!isSearching && page > 1 && rows.length === 1) {
      setPage(page - 1);
      return;
    }
    refetch();
  };

  // `isShow` is mandatory - DataTable renders nothing for an action without it.
  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-info',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdDownload color="white" size={16} />,
      handler: handleDownload,
      bgColor: 'btn-success',
      tooltip: 'Download',
      componentCode: AccountingComponentCode.Download,
      isShow: () => hasDownloadPermission,
      // `hasStoredFile: false` means there is nothing to stream; the row in
      // flight is disabled too, so one slow file does not lock the others.
      disableHandler: (item) =>
        item?.hasStoredFile === false || downloadingId === item?.id
    },
    {
      icon: <MdCancel color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Cancel',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission,
      // A statement a run still uses (cancelBlockedReason) - cancel the run
      // first (user, 2026-10-12).
      disableHandler: isCancelBlocked
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_UPLOADED_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_UPLOADED_LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              // Read-only screen: without this the header renders an Add
              // button whose `handleAdd` is undefined and throws on click.
              disabledAdd={true}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
                setSearchPage={setPage}
              />
            )}

            <div className="card-body">
              {/* Why Delete is greyed out, and the way round it (user,
                  2026-10-12) - a disabled button shows no tooltip, so it is
                  said here, only while a row on this page is blocked. Each
                  statement's own reason is on its View page.
                  Commented out 2026-10-25 (user). */}
              {/* {hasViewPermission &&
                hasDeletePermission &&
                rows.some(isCancelBlocked) && (
                  <div
                    className="rounded py-2 px-3 fs-12 mb-3"
                    style={noteStyle('info')}
                    data-testid="bank-upload-delete-help">
                    <div className="fw-bold mb-1">
                      Why is Delete greyed out on some statements?
                    </div>
                    <ul className="mb-0 ps-3">
                      <li>
                        A statement that has been reconciled cannot be deleted
                        while its reconciliation run exists. Open the statement
                        (View), choose Open Reconciliation Run and cancel the
                        run there - the statement can then be deleted here.
                      </li>
                      <li>
                        A run that has already posted vouchers cannot be
                        cancelled, so its statement cannot be deleted. Contact
                        your administrator.
                      </li>
                    </ul>
                  </div>
                )} */}

              {hasViewPermission ? (
                <DataTable
                  columns={columns}
                  data={rows}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isFetching}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  actionIcons={actionIcons}
                  defaultHiddenColumns={OPTIONAL_COLUMNS}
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

      {deletingUpload && (
        <ReasonActionModal
          title="Delete Bank Statement"
          endpoint={API.BANK_STATEMENT_UPLOAD_CANCEL}
          // Exactly the two keys CancelUploadRequestDto declares.
          buildPayload={(reason) => ({
            bankStatementUploadId: deletingUpload.id,
            reason
          })}
          submitLabel="Delete"
          busyLabel="Deleting..."
          placeholder="Why is this statement being deleted?"
          successFallback="Bank statement deleted"
          failureFallback="The statement could not be deleted."
          testIdPrefix="bank-upload-delete"
          onClose={() => setDeletingUpload(null)}
          onDone={handleDeleted}>
          <UploadToDelete upload={deletingUpload} />
        </ReasonActionModal>
      )}
    </>
  );
};

export default BankUploaded;
