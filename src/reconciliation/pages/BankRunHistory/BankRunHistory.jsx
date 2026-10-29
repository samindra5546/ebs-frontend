// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdCancel, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import ReasonActionModal from '@reconciliation/components/ReasonActionModal';
import RunStatusPill from '@reconciliation/components/RunStatusPill';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import { isRunDraft } from '@reconciliation/Utils/bankReconLines';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  isCancelBlocked
  // noteStyle - only the Delete help note below used it, and that note is
  // commented out (user); commented out with it 2026-10-28.
} from '@reconciliation/Utils/cancelBlocked';
import {
  datePickerFieldNames,
  formatDateParams
} from '@reconciliation/Utils/dateParams';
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
import amountFormatter from '@accounting/utils/other-text';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/** Free-text params: trimmed, and dropped when only whitespace was typed. */
const TEXT_PARAM_KEYS = ['search'];

/**
 * Workflow stamps that stay null until a run is submitted / reviewed - hidden
 * by default, revealable from the table's settings panel.
 */
const OPTIONAL_COLUMNS = [
  'isBalanced',
  'totalLines',
  'unresolvedCount',
  'submittedDate',
  'reviewedDate'
];

/**
 * Which run the Delete modal is about, from its list row - account, period,
 * status, line counts and creation time - so the reason is given for the
 * right one.
 */
const RunToDelete = ({ run }) => {
  const period = [run?.periodFrom, run?.periodTo]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join(' to ');

  return (
    <>
      <div
        className="rounded p-2 mb-2"
        style={RESOLVE_PANEL_STYLE}
        data-testid="bank-run-delete-summary">
        <div className="fw-semibold text-break">
          {run?.bankAccountLabel || run?.bankAccountNo || 'Bank account'}
        </div>
        <div className="text-muted">
          {[period, run?.statusName].filter(Boolean).join(' · ')}
        </div>
        {typeof run?.totalLines === 'number' && (
          <div className="text-muted">
            {`${run.totalLines.toLocaleString()} lines, ${(run?.unresolvedCount ?? 0).toLocaleString()} unresolved`}
          </div>
        )}
        {run?.createdDate && (
          <div className="text-muted">
            Created {formatDateWithTime12H(run.createdDate)}
          </div>
        )}
      </div>
      This reconciliation run will be deleted.
    </>
  );
};

/**
 * Delete cancels the run, and only a DRAFT can be cancelled (approval
 * workflow, user, 2026-10-15) - so a run pending approval or completed is
 * blocked as well as one the backend itself will not cancel.
 */
const isDeleteBlocked = (run) => isCancelBlocked(run) || !isRunDraft(run);

/** Right-aligned amount cell. */
const amountColumn = (header, accessorKey) => ({
  header,
  accessorKey,
  cell: ({ getValue }) => amountFormatter(getValue()),
  meta: { align: 'right' },
  enableColumnFilter: false
});

/**
 * Difference's text colour by sign (user, 2026-10-29): positive green,
 * negative red, zero left plain. Each is mixed toward the table's own text
 * colour rather than used raw - the theme's success / danger are too light
 * for text on a white row (about 2.4:1 and 2.9:1), and mixing toward
 * `--table-body-text` darkens them in light mode and lightens them in dark,
 * so both land above 4.5:1 in either theme.
 */
const SIGN_TEXT_COLOR = {
  positive: 'color-mix(in srgb, var(--success) 65%, var(--table-body-text))',
  negative: 'color-mix(in srgb, var(--danger) 65%, var(--table-body-text))'
};

const signedAmountStyle = (value) => {
  const amount = parseFloat(value);
  if (!(amount > 0 || amount < 0)) return undefined; // zero, empty, NaN
  return {
    color: amount > 0 ? SIGN_TEXT_COLOR.positive : SIGN_TEXT_COLOR.negative,
    fontWeight: 600
  };
};

/**
 * Bank Reconciliation Run History - route `bank-run-history`.
 *
 * Reads `BankReconciliationRun/GetAll` - bankAccountId, status, from, to,
 * search, pageNumber, pageSize. `CommonFilterFields` passes each field's
 * `name` straight through as a request param, so the field names below are
 * WIRE names (bound case-insensitively by ASP.NET Core).
 *
 * Status comes from `BankReconciliationEnum/RunStatuses` - NOT the OTA
 * `ReconciliationEnum/RunStatuses`, a separate endpoint whose members need
 * not match.
 *
 * Row actions: View opens `bank-run-history/:id/details`; Delete
 * (2026-10-12) asks for a mandatory reason and sends
 * `BankReconciliationRun/Cancel` - the same call as the run card's Cancel
 * Run, labelled Delete here (user). Disabled on a row the backend will not
 * cancel (`isCancelBlocked`), e.g. a run that already posted vouchers.
 */
const BankRunHistory = () => {
  const { hasViewPermission } = useAccessPermission();
  // Run Recon (7100), like the run card's Cancel Run - the same call, so the
  // same roles.
  const { hasPermission: hasCancelRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const navigate = useNavigate();

  const { TITLE_TEXT, BANK_RUN_HISTORY_TITLE_TEXT, BANK_RUN_HISTORY_LIST } =
    BREADCRUMB_TEXT.bankRunHistory;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // While a filter is active the request must start from page 1 - otherwise a
  // narrowed result set is read from whatever page the user was on.
  const isSearching = useIsSearching(searchValues);

  const { data, isFetching, refetch } = useGET(
    `${API.BANK_RECON_RUN_LIST}?pageNumber=${isSearching ? 1 : page}&pageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  /**
   * Fetched on mount, not only with the filter panel open: besides feeding
   * the filter it names the Bank Account column, which needs it on first
   * paint. Cached for the session, so it is one request either way.
   */
  const { bankAccountOptions } = useBankAccountOptions(hasViewPermission);

  const bankAccountNames = useMemo(
    () => new Map(bankAccountOptions.map((option) => [option.id, option.name])),
    [bankAccountOptions]
  );

  // For BOTH the filter options and the Status column's label.
  const { data: runStatusResponse } = useGET(
    API.BANK_RECON_ENUM_RUN_STATUSES,
    null,
    hasViewPermission,
    ENUM_QUERY_OPTIONS
  );

  const runStatusOptions = useMemo(
    () => toEnumOptions(runStatusResponse),
    [runStatusResponse]
  );

  const runStatusNames = useMemo(
    () => toEnumNameMap(runStatusOptions),
    [runStatusOptions]
  );

  /**
   * `value -> code` ("PendingApproval"), for the Status pill's colour - read
   * off the raw enum, since toEnumOptions keeps only id and name. Colour is
   * keyed on the code, not the int (see Utils/runStatusTone.js).
   */
  const runStatusCodes = useMemo(
    () =>
      new Map(
        (runStatusResponse?.data ?? [])
          .filter((item) => (item?.value ?? item?.id) != null)
          .map((item) => [String(item?.value ?? item?.id), item?.code])
      ),
    [runStatusResponse]
  );

  /**
   * The page's rows with two display labels resolved: `bankAccountLabel`
   * (the row has `bankAccountId`/`bankAccountNo` but no account NAME) and
   * `statusName` (the row has only the int) - plus `statusCode`, which only
   * picks the Status pill's colour.
   *
   * Resolved INTO the data rather than in a column's `accessorFn`: TanStack
   * Table caches accessor results per row and recomputes them only when the
   * data changes, so a lookup that lands after the list - as the account list
   * did on first load - left the fallback stuck on screen. A new rows array
   * whenever either lookup changes is what invalidates that cache. It also
   * means sorting, the column filters and the global search all work on the
   * text the user actually sees.
   *
   * Fallbacks keep a cell from going blank while a lookup is in flight: the
   * account number, and the raw status int.
   */
  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).map((row) => ({
        ...row,
        bankAccountLabel:
          bankAccountNames.get(row?.bankAccountId) ?? row?.bankAccountNo ?? '',
        statusName:
          runStatusNames.get(String(row?.status)) ?? row?.status ?? '',
        statusCode: runStatusCodes.get(String(row?.status)) ?? null
      })),
    [data, bankAccountNames, runStatusNames, runStatusCodes]
  );

  // Columns from a real `BankReconciliationRun/GetAll` row (2026-10-04).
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
        header: 'Bank Account',
        accessorKey: 'bankAccountLabel',
        size: 260,
        filterFn: 'customFilter'
      },
      // {
      //   header: 'Bank Code',
      //   accessorKey: 'bankCode',
      //   filterFn: 'customFilter'
      // },
      {
        header: 'GL Account No.',
        // The GL code (user, 2026-10-28) - it showed the chart of account no.
        // until then:
        // accessorKey: 'chartOfAccountNo',
        accessorKey: 'glCode',
        filterFn: 'customFilter'
      },
      {
        header: 'From',
        accessorKey: 'periodFrom',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'To',
        accessorKey: 'periodTo',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      // Amounts arrive as STRINGS ("4694635.61000"); amountFormatter
      // parseFloats them. GL closing and the difference are legitimately
      // negative, so the sign is kept.
      amountColumn('Statement Closing Balance', 'statementClosingBalance'),
      amountColumn('GL Closing Balance', 'glClosingBalance'),
      {
        ...amountColumn('Difference', 'difference'),
        // Coloured by sign (user, 2026-10-29) - see SIGN_TEXT_COLOR.
        cell: ({ getValue }) => (
          <span
            style={signedAmountStyle(getValue())}
            data-testid="bank-run-difference-cell">
            {amountFormatter(getValue())}
          </span>
        )
      },
      {
        header: 'Balanced',
        accessorKey: 'isBalanced',
        cell: ({ getValue }) => (getValue() ? '🟢 Yes' : '🔴 No'),
        meta: { align: 'center' },
        enableColumnFilter: false
      },
      {
        header: 'Total Lines',
        accessorKey: 'totalLines',
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Unresolved',
        accessorKey: 'unresolvedCount',
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      {
        header: 'Status',
        accessorKey: 'statusName',
        // Colour-coded per status (user, 2026-10-29). Search and the column
        // filter still read the name.
        cell: ({ getValue, row }) => (
          <RunStatusPill code={row.original?.statusCode} name={getValue()} />
        ),
        meta: { align: 'center' },
        filterFn: 'customFilter'
      },
      {
        header: 'Created At',
        accessorKey: 'createdDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Submitted At',
        accessorKey: 'submittedDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Reviewed At',
        accessorKey: 'reviewedDate',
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
        label: 'Status',
        name: 'status',
        isSearchable: true,
        options: runStatusOptions,
        dataLabel: 'name',
        dataValue: 'id'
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
      },
      {
        label: 'Search',
        name: 'search',
        type: 'text',
        placeholder: 'Search runs'
      }
    ],
    [bankAccountOptions, runStatusOptions]
  );

  const dateParamKeys = useMemo(
    () => datePickerFieldNames(searchFields),
    [searchFields]
  );

  /**
   * The run id is a PATH segment, so the route is built absolutely -
   * reconciliation routes mount at `path: ''`, where a relative `navigate`
   * would resolve against the app root. The details page fetches the run by
   * that id, so nothing travels in router state.
   */
  const handleView = (item) => {
    if (!item?.id) return;
    navigate(`/bank-run-history/${item.id}/details`);
  };

  /** The row whose Delete modal is open; null while none is. */
  const [deletingRun, setDeletingRun] = useState(null);

  const handleDelete = (item) => {
    if (!item?.id || isDeleteBlocked(item)) return;
    setDeletingRun(item);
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
      icon: <MdCancel color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Cancel',
      componentCode: AccountingComponentCode.RunReconciliation,
      isShow: () => hasCancelRunPermission,
      // e.g. a run that posted vouchers (cancelBlockedReason) - re-run the
      // period instead (user, 2026-10-12).
      disableHandler: isDeleteBlocked
    }
  ];

  const handleSearchFieldsValue = (values) => {
    const next = formatDateParams(values, dateParamKeys);

    TEXT_PARAM_KEYS.forEach((key) => {
      if (typeof next[key] !== 'string') return;
      next[key] = next[key].trim();
      if (!next[key]) delete next[key];
    });

    setSearchValues(next);
  };

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_RUN_HISTORY_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_RUN_HISTORY_LIST}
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
              {/* Why Delete is greyed out (user, 2026-10-12) - a disabled
                  button shows no tooltip, so it is said here, only while a
                  run on this page is blocked. Same note as Bank Uploaded
                  Statements'. */}

              {/* {hasViewPermission &&
                hasCancelRunPermission &&
                rows.some(isDeleteBlocked) && (
                  <div
                    className="rounded py-2 px-3 fs-12 mb-3"
                    style={noteStyle('info')}
                    data-testid="bank-run-delete-help">
                    <div className="fw-bold mb-1">
                      Why is Delete greyed out on some runs?
                    </div>
                    <ul className="mb-0 ps-3">
                      <li>
                        Only a draft can be deleted - not a run pending
                        approval, and not a completed one (approval is final).
                      </li>
                      <li>
                        A run cannot be deleted once resolving its lines has
                        posted vouchers in Accounting - deleting it would leave
                        those vouchers with nothing pointing at them.
                      </li>
                      <li>
                        To reconcile the period again, run it again from Bank
                        Reconciliation. If this run itself has to go, contact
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
                  defaultHiddenColumns={OPTIONAL_COLUMNS}
                  actionIcons={actionIcons}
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

      {deletingRun && (
        <ReasonActionModal
          title="Delete Reconciliation Run"
          endpoint={API.BANK_RECON_RUN_CANCEL}
          // Exactly the two keys CancelRunRequestDto declares.
          buildPayload={(reason) => ({ runId: deletingRun.id, reason })}
          submitLabel="Delete"
          busyLabel="Deleting..."
          placeholder="Why is this run being deleted?"
          successFallback="Reconciliation run deleted"
          failureFallback="The run could not be deleted."
          testIdPrefix="bank-run-delete"
          onClose={() => setDeletingRun(null)}
          onDone={handleDeleted}>
          <RunToDelete run={deletingRun} />
        </ReasonActionModal>
      )}
    </>
  );
};

export default BankRunHistory;
