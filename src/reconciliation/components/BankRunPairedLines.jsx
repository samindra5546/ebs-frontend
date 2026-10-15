// --- third-party packages ---
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheck, MdSearch } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import BankResolveLineModal from '@reconciliation/components/BankResolveLineModal';
import BankRunLogButton from '@reconciliation/components/BankRunLogButton';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import {
  BUCKET_CODE,
  LINES_QUERY_OPTIONS,
  RESOLUTION,
  RESOLUTION_LABEL,
  groupResolutionFor,
  isRunDraft,
  pendingStepFor,
  resolutionFor,
  settledGlLines
} from '@reconciliation/Utils/bankReconLines';
import { lineLogSubtitle } from '@reconciliation/Utils/runLogs';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useDebounce } from '@/shared/hooks/useDebounce';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;
/**
 * Mismatched shows 100 lines a page: a group's lines arrive next to each
 * other, but a page boundary can still cut through a group, and mismatched
 * lines are few (backend's advice, 2026-10-10). A group cut anyway is caught
 * - see `missing` in the groups below.
 */
const MISMATCHED_PAGE_SIZE = 100;
const SEARCH_DEBOUNCE_MS = 500;

/**
 * Column count, for the explanation row that spans them all - plus one for
 * the Action column, which only the Mismatched tab has. Includes Log, the
 * last column (2026-10-15).
 */
const BASE_COLUMN_COUNT = 16;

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
/** The heavy rule between the bank half (left) and the GL half (right). */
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
/**
 * A group of lines (reasons 4, 5, 6 - one `groupKey`) is drawn as one box: a
 * header row with its totals and its ONE button, then its lines. The border
 * goes on the group's own <tbody> (the table collapses borders), in a tint
 * that reads in both themes; red while the group is half-resolved.
 */
const GROUP_BOX_STYLE = {
  border: '2px solid color-mix(in srgb, var(--secondary) 55%, transparent)'
};
const PENDING_GROUP_BOX_STYLE = { border: '2px solid var(--danger)' };
const GROUP_HEADER_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--secondary) 10%, transparent)',
  color: 'var(--text-main)'
};

/**
 * Blank space above and below a group's box (user, 2026-10-10), so the box
 * does not butt against the next line. One full-width cell with no border:
 * the bank | GL divider and the row rules stop at it instead of running
 * straight into the box.
 */
const GROUP_GAP_CELL_STYLE = {
  height: '0.75rem',
  padding: 0,
  border: 'none',
  backgroundColor: 'transparent'
};

/** A number from the API's fixed-decimal strings, or `null`. */
const toNumber = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? null : number;
};

const CHEQUE_CHIP_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--info) 20%, transparent)',
  color: 'var(--text-main)'
};

const NUMBER_CELL = 'text-end text-nowrap';

/**
 * Fixed widths for the free-text columns, so a long narration WRAPS instead
 * of stretching its column and pushing the right half off-screen (it did: the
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
 * A Match or Mismatched bucket as the statement line and the GL entry side by
 * side - bank half on the left, a heavy divider, GL half, then a status (the
 * usual convention; GL was on the left until 2026-10-14) - with a "↳" line
 * under each pair explaining it. The DataTable cannot group columns or carry
 * a full-width row per line, which is what makes the pairing readable.
 *
 * Reads `BankReconciliationRun/Lines?runId&bucket` (same URL as the DataTable
 * used, so the same cache entry) plus the endpoint's own `search`, debounced,
 * since the DataTable's client-side search box goes with it.
 */
const BankRunPairedLines = ({ runId, run, bucket, code }) => {
  const isMismatched = code === BUCKET_CODE.MISMATCHED;

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(
    isMismatched ? MISMATCHED_PAGE_SIZE : DEFAULT_SIZE
  );
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  // A new search is a new result set - back to its first page.
  useEffect(() => {
    setPage(DEFAULT_PAGE);
  }, [search]);

  const columnCount = BASE_COLUMN_COUNT + (isMismatched ? 1 : 0);
  /** Status, Action on Mismatched, then Log - the columns after the two halves. */
  const trailingColumnCount = isMismatched ? 3 : 2;

  // Resolving has its own code, Resolve (7200) - it was Update until
  // 2026-10-11.
  const { hasPermission: hasResolvePermission } = useAccessPermission(
    AccountingComponentCode.ResolveReconciliation
  );

  /**
   * Only a DRAFT's lines can be resolved (approval workflow, user,
   * 2026-10-15) - Pending Approval / Completed answer 409, so no Action
   * buttons and no modal.
   */
  const canResolve = hasResolvePermission && isRunDraft(run);

  /** The line whose resolve modal is open, with how it resolves. */
  const [resolving, setResolving] = useState(null);

  /**
   * Opens the resolve modal for a line - or for a GROUP, with all its lines -
   * shaped by how it resolves, and on the step that is left when the first one
   * is already done. A group's request names its first line; any member
   * resolves the whole group (backend, 2026-10-10).
   */
  const startResolve = (entry) =>
    setResolving(
      entry.type === 'group'
        ? {
            line: entry.lines[0],
            group: { key: entry.groupKey, lines: entry.lines },
            resolution: entry.resolution,
            pendingStep: entry.pendingStep
          }
        : {
            line: entry.line,
            resolution: entry.resolution,
            pendingStep: entry.pendingStep
          }
    );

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

  /**
   * The page as entries: a line on its own, or a GROUP - the lines sharing a
   * `groupKey` (reasons 4, 5, 6; backend, 2026-10-10). The API sends a group's
   * lines next to each other, at the earliest member's position, so a group
   * takes the place of its first line and nothing is re-sorted here. Never
   * grouped by `normalizedReference`: the same reference can turn up in other
   * buckets, and `groupKey` already leaves those out.
   */
  const entries = useMemo(() => {
    const list = [];
    const groups = new Map();
    items.forEach((item) => {
      const groupKey = isMismatched ? item.line?.groupKey : null;
      if (!groupKey) {
        list.push({ type: 'line', key: item.key, item });
        return;
      }
      if (!groups.has(groupKey)) {
        const group = {
          type: 'group',
          key: `group-${groupKey}`,
          groupKey,
          members: []
        };
        groups.set(groupKey, group);
        list.push(group);
      }
      groups.get(groupKey).members.push(item);
    });

    groups.forEach((group) => {
      const groupLines = group.members.map((member) => member.line);
      const first = groupLines[0];

      // Every member names the whole group - fewer here than that means the
      // rest is on another page, or filtered out by the search.
      const expected =
        (Array.isArray(first?.groupLineIds) && first.groupLineIds.length) ||
        first?.groupLineCount ||
        groupLines.length;

      const { resolution, pendingStep } = groupResolutionFor(groupLines);
      const isResolved = groupLines.every((line) => line?.isResolved);

      let status;
      if (pendingStep) {
        status = { label: PENDING_COPY[pendingStep].status, tone: 'pending' };
      } else if (isResolved) {
        status = {
          label: actionNames.get(String(first?.resolvedAction)) ?? 'Resolved',
          tone: 'ok'
        };
      } else {
        status = {
          label:
            mismatchReasonNames.get(String(first?.mismatchReason)) ||
            'To Check',
          tone: 'attention'
        };
      }

      // The group's totals - the same on every member - with a fallback to
      // the members' own figures should the group fields ever be missing.
      const bankTotal = Math.abs(
        toNumber(first?.groupBankTotal) ??
          groupLines.reduce(
            (sum, line) => sum + Math.abs(toNumber(line?.amount) ?? 0),
            0
          )
      );
      const glTotal = Math.abs(
        toNumber(first?.groupGlTotal) ??
          groupLines
            .flatMap((line) =>
              Array.isArray(line?.glLines) ? line.glLines : []
            )
            .reduce(
              (sum, gl) => sum + Math.abs(toNumber(gl?.drCrAmount) ?? 0),
              0
            )
      );

      Object.assign(group, {
        lines: groupLines,
        resolution,
        pendingStep,
        status,
        missing: Math.max(0, expected - groupLines.length),
        bankCount: first?.groupLineCount ?? groupLines.length,
        glCount: first?.groupGlCount ?? null,
        bankTotal,
        glTotal,
        gap: bankTotal - glTotal,
        voucherNo:
          groupLines.find((line) => line?.createdVoucherNo)?.createdVoucherNo ??
          null,
        remark: groupLines.find((line) => line?.remark)?.remark ?? null
      });
    });

    return list;
  }, [items, isMismatched, mismatchReasonNames, actionNames]);

  /** The Action button of a line or a group - one per group, never per member. */
  const renderResolveButton = (entry, { testId, blocked = false }) =>
    entry.resolution &&
    canResolve && (
      <Button
        type="button"
        size="sm"
        variant="outline-primary"
        className="text-nowrap"
        data-testid={testId}
        // While the lines reload after a resolve, the row on screen may already
        // be resolved - acting on it would only earn "That line has already
        // been resolved." (400). A group not wholly on screen is blocked too.
        disabled={isFetching || blocked}
        onClick={() => startResolve(entry)}>
        {/* A half-done line or group names the step it has left: Accept
            Group, or Create Voucher (see BankResolveLineModal). */}
        {RESOLUTION_LABEL[entry.pendingStep ?? entry.resolution]}
      </Button>
    );

  /**
   * One line's row (bank half | GL half | status | action) and its "↳" line.
   * Inside a group (`inGroup`) the status, the button and the "↳" line belong
   * to the group's header instead, so the member row carries neither.
   */
  const renderLineRows = (item, { inGroup = false, pending = false } = {}) => (
    <Fragment key={item.key}>
      <tr
        className="align-top"
        data-pending-step={(!inGroup && item.pendingStep) || undefined}
        style={
          (inGroup ? pending : item.pendingStep) ? PENDING_ROW_STYLE : undefined
        }>
        <td>{item.serial}</td>

        {/* --- bank half - left, the usual convention (user, 2026-10-14) --- */}
        <td className="text-nowrap">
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

        {/* --- GL half --- */}
        <td className="text-nowrap" style={DIVIDER_STYLE}>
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

        <td className="text-center">
          {/* A group's status is on its header, once. */}
          {!inGroup && (
            <span
              className="badge rounded-pill text-wrap"
              style={PILL_STYLE[item.status.tone]}>
              {item.status.icon && <MdCheck className="me-1" />}
              {item.status.label}
            </span>
          )}
        </td>

        {isMismatched && (
          <td className="text-center">
            {/* No button on a group member - sending any one member
                  resolves the whole group, so its button is on the header. */}
            {!inGroup &&
              renderResolveButton(item, { testId: 'bank-line-resolve' })}
          </td>
        )}

        {/* The line's activity log - every line, a group's members too, in
            every status (user, 2026-10-15). */}
        <td className="text-center">
          <BankRunLogButton
            runId={runId}
            runLineId={item.line?.id}
            subtitle={lineLogSubtitle(item.line)}
          />
        </td>
      </tr>

      {!inGroup && (item.explanation || item.line?.createdVoucherNo) && (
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
  );

  /** A group's box: its header - totals, gap, status, the one button - then its lines. */
  const renderGroup = (group) => {
    const pending = Boolean(group.pendingStep);
    const headerStyle = pending
      ? PENDING_EXPLANATION_STYLE
      : GROUP_HEADER_STYLE;
    const gapAbs = Math.abs(group.gap);
    let gapText = 'Totals agree';
    if (gapAbs >= 0.005) {
      gapText = `GL is ${amountFormatter(gapAbs)} ${group.gap > 0 ? 'short of' : 'over'} the bank`;
    }

    return (
      <tbody
        key={group.key}
        data-group-key={group.groupKey}
        data-pending-step={group.pendingStep || undefined}
        style={pending ? PENDING_GROUP_BOX_STYLE : GROUP_BOX_STYLE}>
        <tr>
          {/* Everything but Status, Action and Log - those get their own
              cells below, in their columns. */}
          <td
            colSpan={columnCount - trailingColumnCount}
            className="fs-12"
            style={headerStyle}>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="fw-semibold">{group.groupKey}</span>
              <span>
                · Bank: {group.bankCount} line{group.bankCount === 1 ? '' : 's'}{' '}
                ·{' '}
                <span className="fw-semibold">
                  {amountFormatter(group.bankTotal)}
                </span>
              </span>
              <span>
                · GL:{' '}
                {group.glCount != null &&
                  `${group.glCount} ${group.glCount === 1 ? 'entry' : 'entries'} · `}
                <span className="fw-semibold">
                  {amountFormatter(group.glTotal)}
                </span>
              </span>
              <span
                className={gapAbs >= 0.005 ? 'fw-semibold text-danger' : ''}>
                · {gapText}
              </span>
              {/* The status pill and the button sat here, right after the
                  totals, until 2026-10-14 - now in the Status / Action
                  columns, aligned with the single lines (user). */}
            </div>
            <div className="mt-1">
              ↳{' '}
              {group.voucherNo && (
                <>
                  <CreatedVoucherNo voucherNo={group.voucherNo} /> ·{' '}
                </>
              )}
              {/* Server text, rendered as React text nodes - never markup. */}
              {[
                group.pendingStep && PENDING_COPY[group.pendingStep].note,
                group.lines[0]?.mismatchDescription,
                group.remark && `Remark: ${group.remark}`
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
            {group.missing > 0 && (
              <div
                className="mt-1 fw-semibold text-danger"
                data-testid="bank-group-incomplete">
                {search
                  ? `${group.missing} more line${group.missing === 1 ? '' : 's'} of this group ${group.missing === 1 ? 'does' : 'do'} not match the search - clear it to resolve the whole group.`
                  : `${group.missing} more line${group.missing === 1 ? ' is' : 's are'} on another page - show more lines per page to resolve the whole group.`}
              </div>
            )}
          </td>
          {/* Status and Action in their own columns, lined up with the single
              lines' (user, 2026-10-14). One per group - sending any member
              resolves the whole group. */}
          <td className="text-center align-middle" style={headerStyle}>
            <span
              className="badge rounded-pill text-wrap"
              style={PILL_STYLE[group.status.tone]}>
              {group.status.label}
            </span>
          </td>
          {isMismatched && (
            <td className="text-center align-middle" style={headerStyle}>
              {renderResolveButton(group, {
                testId: 'bank-group-resolve',
                blocked: group.missing > 0
              })}
            </td>
          )}
          {/* Log is per line - each member row below has its own. */}
          <td style={headerStyle} />
        </tr>
        {group.members.map((item) =>
          renderLineRows(item, { inGroup: true, pending })
        )}
      </tbody>
    );
  };

  const renderBody = () => {
    if (isFetching && !lines) {
      return (
        <tbody>
          <tr>
            <td colSpan={columnCount}>
              <Loading />
            </td>
          </tr>
        </tbody>
      );
    }
    if (!entries.length) {
      return (
        <tbody>
          <tr>
            <td colSpan={columnCount} className="text-center text-muted py-4">
              {search
                ? 'No lines match this search.'
                : 'No lines in this bucket.'}
            </td>
          </tr>
        </tbody>
      );
    }

    // Each entry its own <tbody>, so a group's box can be drawn round it -
    // with a blank gap wherever a group meets its neighbour.
    return entries.flatMap((entry, index) => {
      const body =
        entry.type === 'group' ? (
          renderGroup(entry)
        ) : (
          <tbody key={entry.key}>{renderLineRows(entry.item)}</tbody>
        );
      const touchesGroup =
        index > 0 &&
        (entry.type === 'group' || entries[index - 1].type === 'group');
      if (!touchesGroup) return [body];
      return [
        <tbody key={`gap-${entry.key}`} aria-hidden="true">
          <tr>
            <td colSpan={columnCount} style={GROUP_GAP_CELL_STYLE} />
          </tr>
        </tbody>,
        body
      ];
    });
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
              <Th>Bank Date</Th>
              <Th style={TEXT_COLUMN(PARTICULARS_WIDTH)}>Bank Particulars</Th>
              <Th style={TEXT_COLUMN(REFERENCE_WIDTH)}>Bank Ref.</Th>
              <Th align="end">Bank Cr</Th>
              <Th align="end">Bank Dr</Th>
              <Th align="end">Bank Balance</Th>
              <Th divider>GL Date</Th>
              <Th>Voucher No.</Th>
              <Th style={TEXT_COLUMN(PARTICULARS_WIDTH)}>GL Particulars</Th>
              <Th style={TEXT_COLUMN(REFERENCE_WIDTH)}>GL Ref.</Th>
              <Th align="end">GL Cr</Th>
              <Th align="end">GL Dr</Th>
              <Th align="end">GL Balance</Th>
              <Th align="center">Status</Th>
              {isMismatched && <Th align="center">Action</Th>}
              <Th align="center">Log</Th>
            </tr>
          </thead>
          {renderBody()}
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

      {resolving && canResolve && (
        <BankResolveLineModal
          line={resolving.line}
          resolution={resolving.resolution}
          pendingStep={resolving.pendingStep}
          group={resolving.group}
          run={run}
          onClose={() => setResolving(null)}
          onResolved={refreshRun}
        />
      )}
    </div>
  );
};

export default BankRunPairedLines;
