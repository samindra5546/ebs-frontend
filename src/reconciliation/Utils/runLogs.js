// --- other modules ---
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * Reading `GET BankReconciliationRun/{runId}/Logs[?runLineId=]` (user,
 * 2026-10-15) - a run's activity log, or one line's. Both answer the same
 * entry shape (sample from the user, 2026-10-15):
 *
 *   { id, bankReconciliationRunId, bankReconciliationRunLineId,
 *     action,        // BankReconciliationEnum/Actions value - 4 Rectified,
 *                    //   11 Run started, 12 Submitted for approval, ...
 *     actorUserId,   // a GUID only - there is no actor NAME yet
 *     actorRole,     // nullable
 *     occurredAt,    // "2026-10-14T16:53:26.070478"
 *     detail }       // server text: what happened, in words
 *
 * `bankReconciliationRunLineId` is set on an entry about one line - in the
 * run's log that is most of them - and empty on a run-level one (Run started,
 * Submitted, ...).
 */

const isBlank = (value) =>
  value === null || value === undefined || String(value).trim() === '';

/** The entries, from `data` - or a paged `data.data`, should it become one. */
const extractEntries = (response) =>
  [response?.data, response?.data?.data].find(Array.isArray) ?? [];

/**
 * Each entry as `{ key, time, whenText, what, who, message, isLineEntry }`,
 * newest first.
 *
 * @param actionNames Map of BankReconciliationEnum/Actions value -> name
 */
export const normalizeRunLogs = (response, { actionNames } = {}) =>
  extractEntries(response)
    .map((entry, index) => {
      const time = Date.parse(entry?.occurredAt);
      return {
        key: entry?.id ?? index,
        time: Number.isFinite(time) ? time : 0,
        whenText: formatDateWithTime12H(entry?.occurredAt) || '',
        // The raw number only while the Actions lookup is still in flight.
        what: isBlank(entry?.action)
          ? 'Activity'
          : (actionNames?.get(String(entry.action)) ??
            `Action ${entry.action}`),
        who: isBlank(entry?.actorRole) ? '' : String(entry.actorRole),
        message: isBlank(entry?.detail) ? '' : String(entry.detail),
        isLineEntry: !isBlank(entry?.bankReconciliationRunLineId)
      };
    })
    .sort((a, b) => b.time - a.time);

/**
 * What a line's log is of, for the modal's subtitle: "Row 12 · 14 Apr 2026 ·
 * 134,880.00 · <description>" - or, for a GL-only line, its voucher number,
 * date and narration instead of the statement's.
 */
export const lineLogSubtitle = (line) => {
  const gl = Array.isArray(line?.glLines) ? line.glLines[0] : null;
  return [
    line?.rowOrder != null ? `Row ${line.rowOrder}` : gl?.transNo,
    dateFormatter(line?.bankTransactionDate ?? line?.lineDate ?? gl?.transDate),
    isBlank(line?.amount) ? null : amountFormatter(line.amount),
    line?.bankDescription || gl?.genParticular
  ]
    .filter(Boolean)
    .join(' · ');
};
