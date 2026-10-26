// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import InfoPopover from '@reconciliation/components/InfoPopover';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import useStartBankRun from '@reconciliation/hooks/use-start-bank-run.hook';
import BankUploadSummaryCard from '@reconciliation/pages/BankReconciliation/BankUploadSummaryCard';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  isCancelBlocked,
  noteStyle
} from '@reconciliation/Utils/cancelBlocked';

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
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/*
 * The key/value header below is COMMENTED OUT 2026-10-10 (user: match Bank
 * Reconciliation's Upload Summary card - "ultimately it is the same thing with
 * a different UI"). The header is now that card (BankUploadSummaryCard); this
 * list, renderHeaderValue, headerRows and the old JSX are kept for a revert.
 *
 * Header facts, in reading order. `isCount` renders 0 as "0" - nothing
 * skipped is a result, not a missing value.
 *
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
 */

/** What the backend sends for "none" in a Guid field. */
const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

const isRealId = (value) => Boolean(value) && value !== EMPTY_GUID;

/**
 * How many of the account's uploads the lookup reads - see `lookedUpRow`.
 * At one statement a month, years of them.
 */
const UPLOAD_LOOKUP_PAGE_SIZE = 100;

/** Null in every sample so far - declared, but hidden until it carries data. */
const OPTIONAL_LINE_COLUMNS = ['secondaryDescription', 'chequeNumber'];

// Commented out 2026-10-10 with HEADER_ROWS above.
// const renderHeaderValue = (
//   header,
//   { key, isDate, isDateTime, isAmount, isCount }
// ) => {
//   const value = header?.[key];
//
//   if (isDate) return value ? dateFormatter(value) : 'N/A';
//   if (isDateTime) return value ? formatDateWithTime12H(value) : 'N/A';
//   if (isAmount)
//     return value === null || value === undefined || value === ''
//       ? 'N/A'
//       : amountFormatter(value);
//   if (isCount)
//     return typeof value === 'number' ? value.toLocaleString() : 'N/A';
//
//   return value || 'N/A';
// };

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
 *
 * From Bank Run Details (View Statement Lines, 2026-10-12) the state is only
 * the run's part of the header (`uploadIsPartial`), so the full row is looked
 * up: `GetAll` for the run's bank account, matched on this page's id - GetAll
 * has no id filter. Not found (or no account) → the run's part is shown.
 *
 * The statement's reconciliation (user, 2026-10-12), from the list row's
 * `runId`, `canCancel` and `cancelBlockedReason`:
 *  - no run yet: Run Reconciliation, here - the same Start, confirm and
 *    refusal dialog as Bank Reconciliation (useStartBankRun) - then on to the
 *    new run's page;
 *  - a run: Open Reconciliation Run, its Bank Run Details page;
 *  - Delete blocked: why, and what to do about it.
 * Only for a list row: the upload result Bank Reconciliation sends has no
 * `runId` key, and that page runs the statement itself.
 */
const BankStatementDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  // Run Recon (7100), as on Bank Reconciliation.
  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const stateHeader = location.state?.upload ?? null;
  const isPartialHeader = Boolean(location.state?.uploadIsPartial);

  /**
   * The full list row for a partial header - file name, line counts, upload
   * time, and whether it can be deleted. The account's newest uploads, newest
   * first, searched for this page's id.
   */
  const { data: lookupResponse, isFetching: lookingUp } = useGET(
    `${API.BANK_STATEMENT_UPLOAD_LIST}?pageNumber=1&pageSize=${UPLOAD_LOOKUP_PAGE_SIZE}`,
    { bankAccountId: stateHeader?.bankAccountId },
    hasViewPermission && isPartialHeader && isRealId(stateHeader?.bankAccountId)
  );

  const lookedUpRow = isPartialHeader
    ? ((lookupResponse?.data?.data ?? []).find(
        (row) => String(row?.id) === String(id)
      ) ?? null)
    : null;

  // While the lookup runs, no card - rather than two tiles that then become
  // four.
  const header =
    lookedUpRow ?? (isPartialHeader && lookingUp ? null : stateHeader);

  /** Did the state come with the run fields? Only a list row does. */
  const knowsRun = Boolean(header) && 'runId' in header;
  const runId = isRealId(header?.runId) ? String(header.runId) : null;
  const deleteBlocked = isCancelBlocked(header);

  /**
   * Start needs the statement's bank account. Some older uploads carry the
   * empty Guid (seen 2026-10-12, SCB) - those cannot be run from here.
   */
  const hasBankAccount = isRealId(header?.bankAccountId);
  const offersRun = knowsRun && !runId && hasRunPermission;

  /**
   * Not run yet, and this role cannot start one: Run Recon (7100) is not on
   * the Bank Uploaded Statements menu. Said on screen (user, 2026-10-12) - the
   * button simply missing read as "this page cannot run reconciliations".
   */
  const runNotPermitted = knowsRun && !runId && !hasRunPermission;

  const openRun = (targetRunId) =>
    navigate(
      targetRunId
        ? `/bank-run-history/${targetRunId}/details`
        : '/bank-run-history'
    );

  // A started run is shown on its own page, with its lines and resolve tabs.
  const { startRun, running } = useStartBankRun(openRun);

  /*
   * Commented out 2026-10-10 with HEADER_ROWS above.
   *
   * Only the facts the source actually carries. The header arrives from two
   * places with different shapes - a `GetAll` row (from the list) or the
   * upload result (from Bank Reconciliation's summary card), which has no
   * bankName / createdDate / remarks. A key that is ABSENT is skipped rather
   * than shown as "N/A"; a key that is present but null still reads "N/A".
   *
   * const headerRows = HEADER_ROWS.filter(
   *   (row) => header?.[row.key] !== undefined
   * );
   */

  /**
   * The header is Bank Reconciliation's Upload Summary card, fed whichever
   * shape arrived - the card shows a tile only for a key that is present:
   *  - from Bank Reconciliation's card: the upload result, all 8 figures;
   *  - from the history list: a `GetAll` row, which carries only Lines
   *    Imported, Rows Skipped and the two balances (seen 2026-10-10 - no
   *    rows read / lines with reference / total debit / total credit).
   *
   * The account label comes with the state from Bank Reconciliation. A list
   * row has `bankAccountId` only, so it is looked up in the same
   * BankAccounts list the upload form uses; the bank code stands in until
   * (or unless) that resolves.
   */
  const labelFromState = location.state?.bankAccountLabel ?? '';
  const { bankAccountOptions } = useBankAccountOptions(
    hasViewPermission && Boolean(header?.bankAccountId) && !labelFromState
  );
  const bankAccountLabel =
    labelFromState ||
    bankAccountOptions.find((option) => option.id === header?.bankAccountId)
      ?.name ||
    header?.bankCode ||
    '';

  /** What a history row adds that the card's tiles do not show. */
  const headerFacts = [
    { label: 'Bank', value: header?.bankName },
    {
      label: 'Uploaded At',
      value: header?.createdDate
        ? formatDateWithTime12H(header.createdDate)
        : ''
    },
    { label: 'Remarks', value: header?.remarks }
  ];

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
      // {
      //   header: 'Value Date',
      //   accessorKey: 'valueDate',
      //   cell: ({ getValue }) => dateFormatter(getValue()) || '',
      //   enableColumnFilter: false
      // },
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
        header: 'Reference / Transaction ID',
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
      amountColumn('Withdrawal (Dr.)', 'debitAmount'),
      amountColumn('Deposit (Cr.)', 'creditAmount'),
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
                    <BankUploadSummaryCard
                      summary={header}
                      bankAccountLabel={bankAccountLabel}
                      // This page IS the imported lines.
                      showViewLines={false}
                      facts={headerFacts}
                      className=""
                      onRun={
                        offersRun && hasBankAccount
                          ? () =>
                              startRun({
                                bankAccountId: header.bankAccountId,
                                bankStatementUploadId: id,
                                statementDateFrom: header.statementDateFrom,
                                statementDateTo: header.statementDateTo,
                                bankAccountLabel
                              })
                          : undefined
                      }
                      running={running}
                      extraActions={
                        <>
                          {runId && (
                            <Button
                              type="button"
                              variant="outline-primary"
                              size="sm"
                              onClick={() => openRun(runId)}
                              data-testid="bank-upload-open-run">
                              Open Reconciliation Run
                            </Button>
                          )}
                          {/* Why Delete is unavailable, behind an (i) beside
                              the run it points at - it was a full-width note
                              under the card (user, 2026-10-26). */}
                          {deleteBlocked && (
                            <InfoPopover
                              label="Cannot be deleted"
                              title="This statement cannot be deleted"
                              tone="info"
                              maxWidth="28rem"
                              testId="bank-upload-delete-blocked-info"
                              popoverTestId="bank-upload-delete-blocked">
                              {/* Server text as a React text node - never
                                  markup. */}
                              {header?.cancelBlockedReason && (
                                <div className="mb-1">
                                  {header.cancelBlockedReason}
                                </div>
                              )}
                              <div>
                                To delete it, open its reconciliation run and
                                cancel the run there, then delete the statement
                                from the list. A run that has already posted
                                vouchers cannot be cancelled - contact your
                                administrator.
                              </div>
                            </InfoPopover>
                          )}
                        </>
                      }
                    />

                    {runNotPermitted && (
                      <div
                        className="rounded py-2 px-3 fs-12 mt-3"
                        style={noteStyle('info')}
                        data-testid="bank-upload-run-not-permitted">
                        No reconciliation has been run on this statement yet.
                        Running one from here needs the Run Recon permission on
                        Bank Uploaded Statements - ask your administrator to
                        grant it.
                      </div>
                    )}

                    {offersRun && !hasBankAccount && (
                      <div
                        className="rounded py-2 px-3 fs-12 mt-3"
                        style={noteStyle('warning')}
                        data-testid="bank-upload-no-account">
                        This statement was uploaded without a bank account, so
                        it cannot be reconciled. Delete it and upload it again
                        from Bank Reconciliation.
                      </div>
                    )}

                    {/* Moved behind an (i) in the card's actions - see
                        extraActions above. Commented out 2026-10-26 (user).
                    {deleteBlocked && (
                      <div
                        className="rounded py-2 px-3 fs-12 mt-3"
                        style={noteStyle('info')}
                        data-testid="bank-upload-delete-blocked">
                        <div className="fw-bold">
                          This statement cannot be deleted
                        </div>
                        {header?.cancelBlockedReason && (
                          <div>{header.cancelBlockedReason}</div>
                        )}
                        <div className="mt-1">
                          To delete it, open its reconciliation run and cancel
                          the run there, then delete the statement from the
                          list. A run that has already posted vouchers cannot be
                          cancelled - contact your administrator.
                        </div>
                      </div>
                    )} */}

                    {/* Old key/value header - commented out 2026-10-10, see
                        HEADER_ROWS.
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
                    </div> */}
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
