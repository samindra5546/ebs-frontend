// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

/**
 * Fetched fresh on every voucher step: Rectify has just changed the GL side,
 * so a cached answer from an earlier opening could be stale.
 */
const QUERY_OPTIONS = { staleTime: 0, cacheTime: 0 };

const firstText = (...values) =>
  values.find((value) => typeof value === 'string' && value.trim()) ?? '';

/** A GL line's signed amount as "35,000.00 Dr" / "35,000.00 Cr". */
const amountLabel = (row) => {
  const amount = parseFloat(row?.drCrAmount ?? row?.amount);
  if (Number.isNaN(amount)) return '';
  // Positive = GL debit, negative = GL credit, as on the run's glLines.
  return `${amountFormatter(Math.abs(amount))} ${amount >= 0 ? 'Dr' : 'Cr'}`;
};

/**
 * ⚠ ASSUMED row shape (2026-11-24): Swagger declares no response body for
 * GlLinesByReference and no sample has been seen. The run's own `glLines`
 * fields are read (transNo, transDate, drCrAmount, genParticular), plus the
 * account the line is posted to under the usual names. Fix the names HERE once
 * a real response is seen - nothing else reads the raw row.
 *
 * The option is the row plus:
 *   id               - the option's own key (the GL line's id)
 *   chartOfAccountId - the account picking it fills in
 *   accountLabel     - "Name (Number)", as the settlement accounts read
 *   subGlId          - the line's sub ledger, if the row names one
 *   name             - what the dropdown shows
 */
export const toGlLineSuggestion = (row, index) => {
  const chartOfAccountId =
    row?.chartOfAccountId ?? row?.chartofAccountId ?? row?.accountId ?? null;
  const accName = firstText(row?.accName, row?.accountName, row?.glName);
  const accountNo = firstText(row?.accountNo, row?.accNo, row?.accountNumber);
  const accountLabel =
    accName && accountNo ? `${accName} (${accountNo})` : accName || accountNo;

  return {
    ...row,
    id: row?.id ?? row?.transactionDetailId ?? `gl-line-${index}`,
    chartOfAccountId: chartOfAccountId ? String(chartOfAccountId) : null,
    accountLabel,
    subGlId: row?.subGlId ?? row?.subGLId ?? null,
    name: [
      accountLabel,
      row?.transNo,
      dateFormatter(row?.transDate),
      amountLabel(row),
      firstText(row?.genParticular, row?.accountParticular)
    ]
      .filter(Boolean)
      .join(' · ')
  };
};

/**
 * The GL lines under a run line's reference -
 * `BankReconciliationLookup/GlLinesByReference?lineId=&reference=` (user,
 * 2026-11-24) - as suggestions for the account of EVERY Create Voucher (after
 * Rectify, the gap voucher, the bank side's - user, same day).
 *
 * `lineId` is the run line Rectify was sent for; `reference` the reference it
 * carries (Rectify's answer, else the line's own). No request without both.
 *
 * `data` is read as an array, or as a paged `{ data: [] }` should it come back
 * that way.
 */
const useGlLinesByReference = ({ lineId, reference } = {}) => {
  const enabled = Boolean(lineId && reference);

  const { data, isFetching, isSuccess, isError, refetch } = useGET(
    `${API.BANK_RECON_LOOKUP_GL_LINES_BY_REFERENCE}?lineId=${lineId}&reference=${encodeURIComponent(reference ?? '')}`,
    null,
    enabled,
    QUERY_OPTIONS
  );

  const suggestions = useMemo(() => {
    let rows = [];
    if (Array.isArray(data?.data)) rows = data.data;
    else if (Array.isArray(data?.data?.data)) rows = data.data.data;
    return rows.map(toGlLineSuggestion);
  }, [data]);

  return {
    suggestions,
    suggestionsEnabled: enabled,
    suggestionsLoading: enabled && isFetching,
    suggestionsLoaded: enabled && isSuccess && !isFetching,
    suggestionsFailed: enabled && isError && !isFetching,
    retrySuggestions: refetch
  };
};

export default useGlLinesByReference;
