// --- third-party packages ---
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheck, MdSearch } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';
import BankResolveLineModal from '@reconciliation/components/BankResolveLineModal';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import {
  BUCKET_CODE,
  LINES_QUERY_OPTIONS,
  RESOLUTION,
  pendingStepFor,
  resolutionFor,
  settledGlLines
} from '@reconciliation/Utils/bankReconLines';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import { useDebounce } from '@/shared/hooks/useDebounce';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 500;

/**
 * Column count, for the explanation row that spans them all - plus one for
 * the Action column, which only the Mismatched tab has.
 */
const BASE_COLUMN_COUNT = 15;

/** The Action button names what it will do, not just "Resolve". */
const RESOLVE_BUTTON_LABEL = {
  [RESOLUTION.CHOOSE_GL]: 'Choose GL',
  [RESOLUTION.RECTIFY]: 'Rectify',
  [RESOLUTION.ACCEPT_GROUP]: 'Accept Group',
  [RESOLUTION.CREATE_VOUCHER]: 'Create Voucher'
};

/**
 * A half-done two-step resolution (pendingStepFor), by the step left: the
 * status pill and the note leading the line's explanation.
 */
const PENDING_COPY = {
  [RESOLUTION.ACCEPT_GROUP]: {
    status: 'Accept Group pending',
    note: 'Voucher for the gap is posted - accept the group to finish'
  },
  [RESOLUTION.CREATE_VOUCHER]: {
    status: 'Voucher pending',
    note: 'Rectified - create the voucher for the difference to finish'
  }
};

const EMPTY = '—';

/**
 * Headings per bucket. The explanation under each line carries the specifics,
 * so these stay general - the backend reports no "tier" for a match, and the
 * subtitle must not claim a matching rule it never stated.
 */
const COPY = {
  [BUCKET_CODE.MATCH]: {
    title: 'Match',
    subtitle: 'Statement lines matched to a GL entry'
  },
  [BUCKET_CODE.MISMATCHED]: {
    title: 'Mismatched',
    subtitle:
      "Both sides exist, but they don't fully agree - the reason is under each line"
  }
};

/**
 * Theme-neutral styling: tints over the card, text in `--text-main`, so both
 * light and dark read without per-theme values. `--bs-table-bg: transparent`
 * keeps Bootstrap's table from painting its own background (same as the
 * Odoo tables in _odoo-tables.scss).
 */
const TABLE_STYLE = {
  '--bs-table-bg': 'transparent',
  color: 'var(--table-body-text)'
};
const HEAD_CELL_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
  color: 'var(--text-main)',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  verticalAlign: 'middle'
};
/** The heavy rule between the GL half and the bank half. */
const DIVIDER_STYLE = { borderLeft: '2px solid var(--text-main)' };
const EXPLANATION_ROW_STYLE = {
  backgroundColor: 'var(--table-row-muted-bg)',
  color: 'var(--text-muted)'
};
const PILL_STYLE = {
  ok: {
    backgroundColor: 'color-mix(in srgb, var(--success) 25%, transparent)',
    color: 'var(--text-main)'
  },
  attention: {
    backgroundColor: 'color-mix(in srgb, var(--warning) 38%, transparent)',
    color: 'var(--text-main)'
  },
  pending: {
    backgroundColor: 'color-mix(in srgb, var(--danger) 30%, transparent)',
    color: 'var(--text-main)'
  }
};

/**
 * A line halfway through a two-step resolution (see BankResolveLineModal): its
 * gap voucher posted but its group not yet accepted, or rectified but its
 * voucher not yet created. Red, so the half-finished resolution stands out
 * from lines that merely need a look. A tint over the card, so the cell text
 * keeps its colour in both themes.
 */
const PENDING_ROW_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--danger) 12%, transparent)'
};
const PENDING_EXPLANATION_STYLE = {
  ...PENDING_ROW_STYLE,
  color: 'var(--text-main)'
};
const CHEQUE_CHIP_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--info) 20%, transparent)',
  color: 'var(--text-main)'
};

const NUMBER_CELL = 'text-end text-nowrap';

/**
 * Fixed widths for the free-text columns, so a long narration WRAPS instead
 * of stretching its column and pushing the bank half off-screen (it did: the
 * GL narration alone took half of a 1600px screen). Sized so all 15 columns
 * fit down to a 1366px laptop; narrower screens scroll the table sideways.
 */
const PARTICULARS_WIDTH = '11rem';
const REFERENCE_WIDTH = '8.5rem';
const TEXT_COLUMN = (width) => ({
  width,
  minWidth: width,
  maxWidth: width,
  whiteSpace: 'normal',
  overflowWrap: 'anywhere'
});

const ALIGN = { start: 'left', end: 'right', center: 'center' };

/**
 * A header cell. Alignment is set inline: the app's global `th` styles centre
 * headings, which left them out of line with their left-aligned values.
 */
const Th = ({ align = 'start', divider = false, style, children }) => (
  <th
    style={{
      ...HEAD_CELL_STYLE,
      textAlign: ALIGN[align],
      ...(divider ? DIVIDER_STYLE : {}),
      ...style
    }}>
    {children}
  </th>
);

/** An amount, or a dash when there is none - or, with `dashZero`, when 0. */
const formatAmount = (value, { dashZero = false } = {}) => {
  if (value === null || value === undefined || value === '') return EMPTY;
  const number = parseFloat(value);
  if (Number.isNaN(number) || (dashZero && number === 0)) return EMPTY;
  return amountFormatter(value);
};

/**
 * A GL entry's signed `drCrAmount` split into its Dr / Cr column.
 *
 * Positive is a GL DEBIT, negative a GL CREDIT - read off live pairs: a bank
 * withdrawal of 56.00 is matched with GL -56.00 (a credit to the bank
 * account), a bank deposit of 1,000,000.00 with GL +1,000,000.00 (a debit).
 */
const glDrCr = (gl) => {
  const amount = parseFloat(gl?.drCrAmount);
  if (Number.isNaN(amount) || amount === 0) return { dr: null, cr: null };
  return amount > 0
    ? { dr: Math.abs(amount), cr: null }
    : { dr: null, cr: Math.abs(amount) };
};

/**
 * One GL value per entry, stacked - a statement line can settle against more
 * than one GL entry, and each keeps its own line in every GL column so they
 * stay aligned across the row.
 */
const GlStack = ({ glLines, render }) =>
  glLines.length ? (
    <div className="d-flex flex-column gap-1">
      {glLines.map((gl, index) => (
        <div key={gl?.id ?? index}>{render(gl)}</div>
      ))}
    </div>
  ) : (
    EMPTY
  );

/**
 * A Match or Mismatched bucket as the GL entry and the statement line side by
 * side - GL half, a heavy divider, bank half, then a status - with a "↳" line
 * under each pair explaining it. The DataTable cannot group columns or carry
 * a full-width row per line, which is what makes the pairing readable.
 *
 * Reads `BankReconciliationRun/Lines?runId&bucket` (same URL as the DataTable
 * used, so the same cache entry) plus the endpoint's own `search`, debounced,
 * since the DataTable's client-side search box goes with it.
 */
const BankRunPairedLines = ({ runId, run, bucket, code }) => {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  // A new search is a new result set - back to its first page.
  useEffect(() => {
    setPage(DEFAULT_PAGE);
  }, [search]);

  const isMismatched = code === BUCKET_CODE.MISMATCHED;
  const columnCount = BASE_COLUMN_COUNT + (isMismatched ? 1 : 0);

  // Resolving changes a line, so it is an update.
  const { hasUpdatePermission } = useAccessPermission();

  /** The line whose resolve modal is open, with how it resolves. */
  const [resolving, setResolving] = useState(null);

  /**
   * Opens the line's resolve modal, shaped by how it resolves - and on the
   * step that is left when the first one is already done.
   */
  const startResolve = (item) =>
    setResolving({
      line: item.line,
      resolution: item.resolution,
      pendingStep: item.pendingStep
    });

  /** A resolve makes the whole run stale - see useRefreshRun. */
  const refreshRun = useRefreshRun(runId, run?.bankAccountId);
  const copy = COPY[code] ?? { title: '', subtitle: '' };

  const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';

  const { data, isFetching } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${bucket}${searchParam}&pageNumber=${page}&pageSize=${size}`,
    null,
    Boolean(runId) && bucket != null,
    LINES_QUERY_OPTIONS
  );

  const lines = data?.data ?? null;

  const {
    matchOriginNames,
    mismatchReasonNames,
    mismatchReasonCodes,
    actionNames,
    actionCodes
  } = useBankLineEnums(Boolean(runId));

  const items = useMemo(
    () =>
      (lines?.data ?? []).map((line, index) => {
        const resolvedAction = line?.isResolved
          ? actionNames.get(String(line?.resolvedAction))
          : null;
        const matchOrigin = matchOriginNames.get(String(line?.matchOrigin));
        const mismatchReason = mismatchReasonNames.get(
          String(line?.mismatchReason)
        );

        /**
         * The "↳" line. Mismatched: the backend's own sentence (falling back
         * to the reason's name). Match: how it was matched + where the GL
         * date fell - the backend reports no tier, so none is invented.
         */
        const explanation = isMismatched
          ? (line?.mismatchDescription ?? mismatchReason ?? '')
          : [resolvedAction, matchOrigin].filter(Boolean).join(' · ');

        // How the line resolves, by its mismatch reason; `null` (no button)
        // for a reason with no agreed resolution.
        const reasonResolution = isMismatched
          ? resolutionFor(
              line,
              mismatchReasonCodes.get(String(line?.mismatchReason))
            )
          : null;

        /**
         * Step 1 of a two-step resolution done, step 2 not - PER LINE (see
         * pendingStepFor): Create Voucher -> Accept Group pending, or
         * Rectify -> Create Voucher pending.
         */
        const pendingStep = pendingStepFor(
          line,
          reasonResolution,
          actionCodes.get(String(line?.resolvedAction))
        );

        // Only an unresolved line gets a button - a half-done one included,
        // which stays unresolved until its second step (pendingStepFor).
        const resolution = !line?.isResolved ? reasonResolution : null;

        // Pending step (red); resolved -> what was done (green); else
        // Matched (green) or the mismatch reason (yellow).
        let status;
        if (pendingStep) {
          status = { label: PENDING_COPY[pendingStep].status, tone: 'pending' };
        } else if (resolvedAction && isMismatched) {
          status = { label: resolvedAction, tone: 'ok' };
        } else if (isMismatched) {
          status = { label: mismatchReason || 'To Check', tone: 'attention' };
        } else {
          status = { label: 'Matched', tone: 'ok', icon: true };
        }

        return {
          key: line?.id ?? index,
          serial: (page - 1) * size + index + 1,
          glLines: settledGlLines(line),
          line,
          resolution,
          pendingStep,
          explanation: [
            pendingStep && PENDING_COPY[pendingStep].note,
            explanation,
            line?.remark && `Remark: ${line.remark}`
          ]
            .filter(Boolean)
            .join(' · '),
          status
        };
      }),
    [
      lines,
      page,
      size,
      isMismatched,
      matchOriginNames,
      mismatchReasonNames,
      mismatchReasonCodes,
      actionNames,
      actionCodes
    ]
  );

  const renderBody = () => {
    if (isFetching && !lines) {
      return (
        <tr>
          <td colSpan={columnCount}>
            <Loading />
          </td>
        </tr>
      );
    }
    if (!items.length) {
      return (
        <tr>
          <td colSpan={columnCount} className="text-center text-muted py-4">
            {search
              ? 'No lines match this search.'
              : 'No lines in this bucket.'}
          </td>
        </tr>
      );
    }

    return items.map((item) => (
      <Fragment key={item.key}>
        <tr
          className="align-top"
          data-pending-step={item.pendingStep || undefined}
          style={item.pendingStep ? PENDING_ROW_STYLE : undefined}>
          <td>{item.serial}</td>

          {/* --- GL half --- */}
          <td className="text-nowrap">
            <GlStack
              glLines={item.glLines}
              render={(gl) => dateFormatter(gl?.transDate) || EMPTY}
            />
          </td>
          <td className="text-nowrap">
            <GlStack
              glLines={item.glLines}
              render={(gl) => gl?.transNo || EMPTY}
            />
          </td>
          <td style={TEXT_COLUMN(PARTICULARS_WIDTH)}>
            <GlStack
              glLines={item.glLines}
              render={(gl) => (
                // The account name on hover - the narration is what reads.
                <span title={gl?.accountParticular ?? ''}>
                  {gl?.genParticular || EMPTY}
                </span>
              )}
            />
          </td>
          <td style={TEXT_COLUMN(REFERENCE_WIDTH)}>
            <GlStack
              glLines={item.glLines}
              render={(gl) => gl?.referenceCode || EMPTY}
            />
          </td>
          <td className={NUMBER_CELL}>
            <GlStack
              glLines={item.glLines}
              render={(gl) => formatAmount(glDrCr(gl).cr)}
            />
          </td>
          <td className={NUMBER_CELL}>
            <GlStack
              glLines={item.glLines}
              render={(gl) => formatAmount(glDrCr(gl).dr)}
            />
          </td>
          <td className={NUMBER_CELL}>
            <GlStack
              glLines={item.glLines}
              render={(gl) => formatAmount(gl?.runningBalance)}
            />
          </td>

          {/* --- bank half --- */}
          <td className="text-nowrap" style={DIVIDER_STYLE}>
            {dateFormatter(item.line?.bankTransactionDate) || EMPTY}
          </td>
          <td style={TEXT_COLUMN(PARTICULARS_WIDTH)}>
            {item.line?.bankDescription || EMPTY}
          </td>
          <td style={TEXT_COLUMN(REFERENCE_WIDTH)}>
            {item.line?.bankReference || EMPTY}
            {item.line?.bankChequeNumber && (
              <div>
                <span
                  className="badge rounded-pill mt-1"
                  style={CHEQUE_CHIP_STYLE}>
                  Cheque {item.line.bankChequeNumber}
                </span>
              </div>
            )}
          </td>
          <td className={NUMBER_CELL}>
            {formatAmount(item.line?.bankCreditAmount, { dashZero: true })}
          </td>
          <td className={NUMBER_CELL}>
            {formatAmount(item.line?.bankDebitAmount, { dashZero: true })}
          </td>
          <td className={NUMBER_CELL}>
            {formatAmount(item.line?.bankRunningBalance)}
          </td>

          <td className="text-center">
            <span
              className="badge rounded-pill text-wrap"
              style={PILL_STYLE[item.status.tone]}>
              {item.status.icon && <MdCheck className="me-1" />}
              {item.status.label}
            </span>
          </td>

          {isMismatched && (
            <td className="text-center">
              {item.resolution && hasUpdatePermission && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline-primary"
                  className="text-nowrap"
                  data-testid="bank-line-resolve"
                  // While the lines reload after a resolve, the row on screen
                  // may already be resolved - acting on it would only earn
                  // "That line has already been resolved." (400).
                  disabled={isFetching}
                  onClick={() => startResolve(item)}>
                  {/* A half-done line names the step it has left: Accept
                      Group, or Create Voucher (see BankResolveLineModal). */}
                  {RESOLVE_BUTTON_LABEL[item.pendingStep ?? item.resolution]}
                </Button>
              )}
            </td>
          )}
        </tr>

        {(item.explanation || item.line?.createdVoucherNo) && (
          <tr>
            <td
              colSpan={columnCount}
              className="fs-12"
              style={
                item.pendingStep
                  ? PENDING_EXPLANATION_STYLE
                  : EXPLANATION_ROW_STYLE
              }>
              ↳{' '}
              {/* The voucher a resolve posted for this line - the gap voucher
                  or Rectify's - with a copy button, first on the full-width
                  line since the row's own columns have no room for it
                  (user, 2026-10-10). Lines carry `createdVoucherNo`. */}
              {item.line?.createdVoucherNo && (
                <>
                  <CreatedVoucherNo voucherNo={item.line.createdVoucherNo} />
                  {item.explanation && ' · '}
                </>
              )}
              {/* Server text, rendered as a React text node - never markup. */}
              {item.explanation}
            </td>
          </tr>
        )}
      </Fragment>
    ));
  };

  const total = lines?.totalRecords;

  return (
    <div>
      <h5 className="mb-1">{copy.title}</h5>
      <p className="text-muted fs-12 mb-3">
        {copy.subtitle}
        {typeof total === 'number' && (
          <>
            {' · '}
            <span className="fw-bold">{total.toLocaleString()}</span>
            {` line${total === 1 ? '' : 's'}${search ? ' found' : ''}`}
          </>
        )}
      </p>

      <div className="position-relative mb-3">
        <MdSearch
          className="position-absolute text-muted"
          size="1.2rem"
          style={{ left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
          aria-hidden="true"
        />
        <input
          type="search"
          className="form-control ps-5"
          // What the backend's `search` actually matches (probed 2026-10-05):
          // bank description, reference, GL voucher no. - NOT the GL
          // narration or amounts, so the hint does not promise those.
          placeholder="Search by description, reference or voucher no..."
          aria-label={`Search ${copy.title} lines`}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </div>

      {/* Border set inline, NOT via Bootstrap's `border` class: that class
          paints `--bs-border-color` with !important, which beat an inline
          colour and drew a light-grey outline in the dark theme. */}
      <div
        className="table-responsive rounded"
        style={{ border: '1px solid var(--border-color)' }}>
        <table className="table table-sm mb-0" style={TABLE_STYLE}>
          <thead>
            <tr>
              <Th>SL</Th>
              <Th>GL Date</Th>
              <Th>Voucher No.</Th>
              <Th style={TEXT_COLUMN(PARTICULARS_WIDTH)}>GL Particulars</Th>
              <Th style={TEXT_COLUMN(REFERENCE_WIDTH)}>GL Ref.</Th>
              <Th align="end">GL Cr</Th>
              <Th align="end">GL Dr</Th>
              <Th align="end">GL Balance</Th>
              <Th divider>Bank Date</Th>
              <Th style={TEXT_COLUMN(PARTICULARS_WIDTH)}>Bank Particulars</Th>
              <Th style={TEXT_COLUMN(REFERENCE_WIDTH)}>Bank Ref.</Th>
              <Th align="end">Bank Cr</Th>
              <Th align="end">Bank Dr</Th>
              <Th align="end">Bank Balance</Th>
              <Th align="center">Status</Th>
              {isMismatched && <Th align="center">Action</Th>}
            </tr>
          </thead>
          <tbody>{renderBody()}</tbody>
        </table>
      </div>

      <BankLinesPager
        page={page}
        setPage={setPage}
        size={size}
        setSize={setSize}
        totalRecords={lines?.totalRecords}
        totalPages={lines?.totalPages}
      />

      {resolving && (
        <BankResolveLineModal
          line={resolving.line}
          resolution={resolving.resolution}
          pendingStep={resolving.pendingStep}
          run={run}
          onClose={() => setResolving(null)}
          onResolved={refreshRun}
        />
      )}
    </div>
  );
};

export default BankRunPairedLines;
