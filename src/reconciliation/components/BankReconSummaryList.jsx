// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheckCircleOutline } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  BUCKET_CODE,
  ENUM_QUERY_OPTIONS,
  LINES_QUERY_OPTIONS,
  MISMATCH_REASON_CODE,
  RESOLUTION_LABEL,
  needsDecision,
  pendingStepFor,
  resolutionFor,
  settledGlLines
} from '@reconciliation/Utils/bankReconLines';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * Carried items are listed per ACCOUNT, not per run, so the ones a page of
 * lines points at are found in this one page of the account's list. Generous
 * on purpose; an account with more open/closed items than this would show the
 * generic "Open Item" label for the overflow rather than a wrong type.
 */
const CARRIED_ITEMS_PAGE_SIZE = 500;

/**
 * Bar fills: the semantic colour at low strength over the card, with text in
 * `--text-main` (#212529 light / #E4E4E4 dark) set EXPLICITLY - inheriting
 * left the dark theme's mid-grey body text on the yellow fill, which was hard
 * to read. Contrast of that text on each blended fill: yellow 13:1 light,
 * 4.6:1 dark; green 6.7:1 dark. A solid `--success` / `--warning` fill would
 * instead need its own contrast text per theme.
 */
const BAR_STYLE = {
  resolved: {
    backgroundColor: 'color-mix(in srgb, var(--success) 28%, transparent)',
    color: 'var(--text-main)'
  },
  decision: {
    backgroundColor: 'color-mix(in srgb, var(--warning) 38%, transparent)',
    color: 'var(--text-main)'
  }
};

/** Shown under a bank-side finding, which carries no `mismatchDescription`. */
const BANK_SIDE_FINDING_EXPLANATION =
  'Found on the statement - no matching GL entry exists yet.';

/** What a GL-side open item does to the balance - nothing yet. */
const OPEN_ITEM_NOTE = 'Open Items (no balance change)';

/** GL entries listed in a "To Check" bar before "+N more". */
const MAX_GL_FACTS = 3;

/** The reason chip inside a yellow bar - a step darker than the bar. */
const REASON_CHIP_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--warning) 55%, var(--card-bg))',
  color: 'var(--text-main)',
  fontWeight: 600
};

const toNumber = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? null : number;
};

/**
 * A GL entry's amount with its side - positive `drCrAmount` is a GL debit,
 * negative a credit (the reading BankRunPairedLines' glDrCr documents).
 */
const glAmountText = (gl) => {
  const amount = toNumber(gl?.drCrAmount);
  if (!amount) return '';
  return `${amountFormatter(Math.abs(amount))} ${amount > 0 ? 'Dr' : 'Cr'}`;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/**
 * What to look at for a line that still needs a decision (user, 2026-10-14:
 * "rather than simply To Check, what to check"), from what the line already
 * carries - no extra request:
 *  - `reason`  - the mismatch reason (or "No GL entry" for a bank-side finding);
 *  - `glFacts` - the GL entries it was compared with: voucher no., date,
 *                amount and side, and "reversed by …" when one was reversed;
 *  - `details` - the gap (bank vs GL, or the group's totals), what a
 *                direction mismatch means, possible matches, the line's age;
 *  - `next`    - the button the resolving tab will offer, named exactly as
 *                there (RESOLUTION_LABEL, resolutionFor / pendingStepFor).
 */
const buildCheck = (
  line,
  { bucketCode, mismatchReasonNames, mismatchReasonCodes, actionCodes }
) => {
  const glLines = Array.isArray(line?.glLines) ? line.glLines : [];
  const age =
    typeof line?.ageInDays === 'number'
      ? `Open ${plural(line.ageInDays, 'day', 'days')}`
      : null;

  if (bucketCode === BUCKET_CODE.BANK_SIDE_FINDING) {
    const matches = line?.possibleMatchLineIds?.length ?? 0;
    return {
      reason: 'No GL entry',
      glFacts: [],
      moreGl: 0,
      noGlText: 'No GL entry carries this reference yet.',
      details: [
        matches > 0 &&
          `${plural(matches, 'possible GL match', 'possible GL matches')}`,
        age
      ].filter(Boolean),
      next:
        matches > 0
          ? `Possible Match (${matches})`
          : 'Create Voucher or Mark Awaiting',
      where: 'Findings - Bank Side'
    };
  }

  const reasonCode = mismatchReasonCodes.get(String(line?.mismatchReason));
  const resolution = resolutionFor(line, reasonCode);
  const pending = pendingStepFor(
    line,
    resolution,
    actionCodes.get(String(line?.resolvedAction))
  );

  const details = [];
  if (line?.groupKey) {
    const bankTotal = toNumber(line?.groupBankTotal) ?? 0;
    const glTotal = toNumber(line?.groupGlTotal) ?? 0;
    const gap = Math.abs(bankTotal - glTotal);
    details.push(
      `Group ${line.groupKey}: bank ${amountFormatter(bankTotal)} vs GL ${amountFormatter(glTotal)}${gap >= 0.005 ? ` - gap ${amountFormatter(gap)}` : ' - totals agree'}`
    );
  } else if (glLines.length) {
    // A reversed GL entry no longer counts against the line.
    const live = glLines.filter((gl) => !gl?.isReversed);
    const bank = Math.abs(toNumber(line?.amount) ?? 0);
    const gl = live.reduce(
      (sum, item) => sum + Math.abs(toNumber(item?.drCrAmount) ?? 0),
      0
    );
    const gap = Math.abs(bank - gl);
    details.push(
      gap < 0.005
        ? 'Amounts agree'
        : `Bank ${amountFormatter(bank)} vs GL ${amountFormatter(gl)}${live.length < glLines.length ? ' after the reversal' : ''} - gap ${amountFormatter(gap)}`
    );
  }

  if (reasonCode === MISMATCH_REASON_CODE.DIRECTION_DIFFERS) {
    // A withdrawal is a GL credit to the bank account, a deposit a debit.
    const isWithdrawal = (toNumber(line?.bankDebitAmount) ?? 0) > 0;
    details.push(
      `Bank ${isWithdrawal ? 'withdrawal' : 'deposit'} - the GL side should be a ${isWithdrawal ? 'Cr' : 'Dr'}`
    );
  }
  if (age) details.push(age);

  const nextLabel = RESOLUTION_LABEL[pending ?? resolution];

  return {
    reason:
      mismatchReasonNames.get(String(line?.mismatchReason)) || 'Mismatched',
    glFacts: glLines.slice(0, MAX_GL_FACTS).map((gl, index) => ({
      key: gl?.id ?? index,
      text: [gl?.transNo, dateFormatter(gl?.transDate), glAmountText(gl)]
        .filter(Boolean)
        .join(' · '),
      reversedBy: gl?.isReversed ? gl?.reversalTransNo || 'a later entry' : null
    })),
    moreGl: Math.max(glLines.length - MAX_GL_FACTS, 0),
    noGlText: 'No GL entry on this line.',
    details,
    next: nextLabel ? `${nextLabel}${pending ? ' (step 2 of 2)' : ''}` : null,
    where: 'Mismatched'
  };
};

/**
 * Every line of the run as a two-column list - the statement line on the
 * left, what became of it on the right - colour-coded green (settled) or
 * yellow (still needs a decision; see `needsDecision`). The run's
 * Reconciliation Summary tab.
 *
 * Reads `BankReconciliationRun/Lines` with no `bucket` (all of them), paged.
 * The open count does NOT come from the page: it is the unresolved total of
 * the decision buckets, asked of the same endpoint with `isResolved=false`,
 * so it covers the whole run whatever page is showing.
 *
 * GL-side lines have no statement data (every bank field is null), so their
 * left card shows the GL entry instead.
 *
 * @param buckets `[{ bucket, code, label }]` from the parent's enum
 */
/**
 * The inside of a yellow bar: "To Check", the reason, and the step to take on
 * the first line; then the GL entries compared and the gap / age line.
 * Server text (voucher numbers, reason names) as React text nodes only.
 */
const CheckDetails = ({ check }) => (
  <>
    <div className="d-flex flex-wrap align-items-center gap-2">
      <span className="fw-bold">To Check</span>
      {check.reason && (
        <span className="badge rounded-pill" style={REASON_CHIP_STYLE}>
          {check.reason}
        </span>
      )}
      <span className="ms-auto fs-12 text-nowrap">
        {check.next ? (
          <>
            Next: <span className="fw-bold">{check.next}</span>
          </>
        ) : (
          'Resolve'
        )}{' '}
        on {check.where}
      </span>
    </div>
    <div className="fs-12 mt-1">
      {check.glFacts.length > 0 ? (
        <div>
          <span className="fw-semibold">GL: </span>
          {check.glFacts.map((fact, index) => (
            <span key={fact.key}>
              {index > 0 && '; '}
              <span
                style={
                  fact.reversedBy
                    ? { textDecoration: 'line-through' }
                    : undefined
                }>
                {fact.text}
              </span>
              {fact.reversedBy && ` - reversed by ${fact.reversedBy}`}
            </span>
          ))}
          {check.moreGl > 0 && ` +${check.moreGl} more`}
        </div>
      ) : (
        <div>{check.noGlText}</div>
      )}
      {check.details.length > 0 && <div>{check.details.join(' · ')}</div>}
    </div>
  </>
);

const BankReconSummaryList = ({ runId, run, buckets }) => {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);

  /** Bucket int -> `{ code, label }`. */
  const bucketByValue = useMemo(
    () =>
      new Map(
        (buckets ?? []).map((item) => [
          String(item.bucket),
          { code: item.code, label: item.label }
        ])
      ),
    [buckets]
  );

  const bucketValueOf = (code) =>
    (buckets ?? []).find((item) => item.code === code)?.bucket;

  // Same URL (so the same cache entry) as any earlier all-lines request.
  const { data, isFetching } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId),
    LINES_QUERY_OPTIONS
  );

  const lines = data?.data ?? null;

  /**
   * One count request per decision bucket - `pageSize=1` because only
   * `totalRecords` is read. Two small calls instead of loading every line.
   */
  const mismatchedValue = bucketValueOf(BUCKET_CODE.MISMATCHED);
  const bankSideValue = bucketValueOf(BUCKET_CODE.BANK_SIDE_FINDING);

  const openCountUrl = (bucket) =>
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${bucket}&isResolved=false&pageNumber=1&pageSize=1`;

  const { data: openMismatched } = useGET(
    openCountUrl(mismatchedValue),
    null,
    Boolean(runId) && mismatchedValue != null,
    LINES_QUERY_OPTIONS
  );
  const { data: openBankSide } = useGET(
    openCountUrl(bankSideValue),
    null,
    Boolean(runId) && bankSideValue != null,
    LINES_QUERY_OPTIONS
  );

  const openCounts = [
    openMismatched?.data?.totalRecords,
    openBankSide?.data?.totalRecords
  ];
  // Only a full count is shown - a partial one would understate what is open.
  const openCount = openCounts.every((count) => typeof count === 'number')
    ? openCounts.reduce((sum, count) => sum + count, 0)
    : null;

  /**
   * Open items are named through the account's carried items (the line only
   * holds `carriedItemId`). Fetched only when this page actually has one.
   */
  const pageHasCarriedItems = (lines?.data ?? []).some(
    (line) => line?.carriedItemId
  );

  const { data: carriedItemsResponse } = useGET(
    `${API.BANK_RECON_RUN_CARRIED_ITEMS}?bankAccountId=${run?.bankAccountId}&pageNumber=1&pageSize=${CARRIED_ITEMS_PAGE_SIZE}`,
    null,
    Boolean(run?.bankAccountId) && pageHasCarriedItems,
    LINES_QUERY_OPTIONS
  );

  const { data: carriedItemTypesResponse } = useGET(
    API.BANK_RECON_ENUM_CARRIED_ITEM_TYPES,
    null,
    pageHasCarriedItems,
    ENUM_QUERY_OPTIONS
  );

  const {
    directionNames,
    actionNames,
    actionCodes,
    mismatchReasonNames,
    mismatchReasonCodes
  } = useBankLineEnums(Boolean(runId));

  /**
   * Each line reduced to what the two columns show. Built here, not in the
   * render, so every lookup is applied once per page rather than per paint.
   */
  const items = useMemo(() => {
    const carriedTypeNames = toEnumNameMap(
      toEnumOptions(carriedItemTypesResponse)
    );
    const carriedTypeById = new Map(
      (carriedItemsResponse?.data?.data ?? []).map((item) => [
        item?.id,
        carriedTypeNames.get(String(item?.itemType)) ?? null
      ])
    );

    return (lines?.data ?? []).map((line, index) => {
      const bucket = bucketByValue.get(String(line?.bucket));
      const isDecision = needsDecision(line, bucket?.code);
      const glLines = settledGlLines(line);
      const firstGl = glLines[0] ?? null;

      // A line with no statement data is a GL entry the bank has not shown.
      const isGlOnly = !line?.bankTransactionDate && !line?.bankDescription;

      let resolution;
      if (isDecision) {
        resolution = {
          label: 'To Check',
          middle: '',
          showAmount: false,
          check: buildCheck(line, {
            bucketCode: bucket?.code,
            mismatchReasonNames,
            mismatchReasonCodes,
            actionCodes
          })
        };
      } else if (line?.carriedItemId) {
        resolution = {
          label: carriedTypeById.get(line.carriedItemId) ?? 'Open Item',
          middle: OPEN_ITEM_NOTE,
          showAmount: true
        };
      } else if (bucket?.code === BUCKET_CODE.MATCH) {
        resolution = {
          label: 'Matched',
          middle: glLines
            .map((gl) => gl?.transNo)
            .filter(Boolean)
            .join(', '),
          showAmount: true
        };
      } else {
        // Resolved by a person (or simply not a decision): say what happened
        // where the backend recorded it, else which bucket it sits in.
        resolution = {
          label:
            (line?.isResolved &&
              actionNames.get(String(line?.resolvedAction))) ||
            bucket?.label ||
            '',
          middle: glLines
            .map((gl) => gl?.transNo)
            .filter(Boolean)
            .join(', '),
          showAmount: true
        };
      }

      return {
        key: line?.id ?? index,
        serial: (page - 1) * size + index + 1,
        isDecision,
        isGlOnly,
        heading: isGlOnly
          ? [firstGl?.transNo, dateFormatter(firstGl?.transDate)]
          : [
              line?.rowOrder != null ? `Row ${line.rowOrder}` : '',
              dateFormatter(line?.bankTransactionDate ?? line?.lineDate)
            ],
        amount: line?.amount,
        direction: directionNames.get(String(line?.direction)) ?? '',
        description: isGlOnly
          ? (firstGl?.genParticular ?? '')
          : (line?.bankDescription ?? ''),
        explanation: isDecision
          ? (line?.mismatchDescription ??
            (bucket?.code === BUCKET_CODE.BANK_SIDE_FINDING
              ? BANK_SIDE_FINDING_EXPLANATION
              : ''))
          : '',
        resolution
      };
    });
  }, [
    lines,
    page,
    size,
    bucketByValue,
    carriedItemsResponse,
    carriedItemTypesResponse,
    directionNames,
    actionNames,
    actionCodes,
    mismatchReasonNames,
    mismatchReasonCodes
  ]);

  /**
   * TODO: wire to the submit-for-approval endpoint once the backend adds it
   * (agreed 2026-10-05). Enabled/disabled already follows `canSubmit`.
   */
  const handleSubmitForApproval = () => {};

  const canSubmit = run?.canSubmit === true;

  const renderBody = () => {
    if (isFetching && !lines) return <Loading />;
    if (!items.length) {
      return <p className="text-muted m-0">No lines in this run.</p>;
    }

    return items.map((item) => (
      <div className="row g-2 align-items-center mb-2" key={item.key}>
        <div className="col-12 col-lg-5">
          {/* Border inline, not Bootstrap's `border` class - see the note in
              BankRunPairedLines: the class's !important colour is light grey
              in the dark theme. */}
          <div
            className="rounded p-2 h-100"
            style={{
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--border-color)'
            }}>
            <div className="text-muted fs-12">
              {item.serial}. {item.heading.filter(Boolean).join(' · ')}
              {item.isGlOnly && (
                // "GL side", not "GL entry": a bank-side finding's
                // explanation already says "no matching GL entry", and the
                // two must not read alike.
                <span className="badge bg-secondary text-white ms-2">
                  GL side
                </span>
              )}
            </div>
            <div className="fw-bold">
              {amountFormatter(item.amount)}
              {item.direction && (
                <span className="text-muted fs-12 fw-normal ms-2">
                  {item.direction}
                </span>
              )}
            </div>
            {item.description && (
              <div className="fs-12 text-break">{item.description}</div>
            )}
            {item.explanation && (
              // Server text, rendered as a React text node - never markup.
              <div className="fs-12 fw-semibold mt-1">{item.explanation}</div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div
            className={`rounded px-3 py-2 ${item.isDecision ? '' : 'd-flex align-items-center gap-3'}`}
            style={item.isDecision ? BAR_STYLE.decision : BAR_STYLE.resolved}
            data-testid={item.isDecision ? 'bank-summary-check' : undefined}>
            {item.isDecision ? (
              <CheckDetails check={item.resolution.check} />
            ) : (
              <>
                <span className="fw-bold text-nowrap">
                  {item.resolution.label}
                </span>
                <span className="flex-grow-1 text-center text-break fs-12">
                  {item.resolution.middle}
                </span>
                {item.resolution.showAmount && (
                  <span className="fw-bold text-nowrap">
                    {amountFormatter(item.amount)}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    ));
  };

  return (
    <div>
      <h5 className="mb-1">Reconciliation Summary</h5>
      <p className="text-muted fs-12 mb-3">
        Every line of the run, colour-coded by outcome - green is matched,
        classified or resolved; yellow still needs a decision.
      </p>

      {/* Column headings only where the columns sit side by side. */}
      <div className="row g-2 d-none d-lg-flex mb-1">
        <div className="col-lg-5 fw-bold fs-12 text-uppercase">Statement</div>
        <div className="col-lg-7 fw-bold fs-12 text-uppercase">Resolution</div>
      </div>

      {renderBody()}

      <BankLinesPager
        page={page}
        setPage={setPage}
        size={size}
        setSize={setSize}
        totalRecords={lines?.totalRecords}
        totalPages={lines?.totalPages}
      />

      <div className="d-flex flex-wrap justify-content-end align-items-center gap-3 mt-3">
        {/* The backend's own reason when it blocks; otherwise how many lines
            are still yellow. The two can disagree - see needsDecision. */}
        {!canSubmit && run?.blockedReason ? (
          <span className="text-warning fs-12">{run.blockedReason}</span>
        ) : (
          openCount > 0 && (
            <span className="text-warning fs-12">
              {openCount.toLocaleString()} line{openCount === 1 ? '' : 's'}{' '}
              still open
            </span>
          )
        )}
        <Button
          type="button"
          variant="primary"
          disabled={!canSubmit}
          title={
            canSubmit
              ? 'Submit this reconciliation for approval'
              : (run?.blockedReason ?? 'This run cannot be submitted yet')
          }
          onClick={handleSubmitForApproval}>
          <MdCheckCircleOutline className="me-1" size="1.1rem" />
          Submit for Approval
        </Button>
      </div>
    </div>
  );
};

export default BankReconSummaryList;
