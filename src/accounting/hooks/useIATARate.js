import { useCallback } from 'react';

import { useUserContext } from '@/context/UserProvider';

/**
 * The single field name both the Currency Rate list and its set-up form key
 * their IATA column on. Kept here so "which column is the IATA one" is stated
 * once rather than string-matched in two files.
 */
export const IATA_RATE_FIELD = 'usdToTargetRateIATA';
export const BANK_RATE_FIELD = 'usdToTargetRateBank';

/**
 * Whether the IATA rate is a real, separately-entered figure for this company.
 *
 * `hasIATARate: false` means the company quotes ONE rate - company setup
 * mirrors the Bank figure into the IATA column rather than leaving it blank
 * (see ReportingCurrencyRepeater), and every consumer downstream is expected to
 * do the same. So the column is hidden, never disabled: a read-only duplicate
 * of the column beside it only raises the question of why there are two.
 *
 * Sourced from `companyInfo` for the same reason `useVoucherRateFields` does -
 * it is company configuration, not per-branch or per-record state.
 *
 * @returns {{
 *   showIATARate: boolean,
 *   omitIATAColumns: (columns: Array) => Array
 * }}
 */
export default function useIATARate() {
  const { companyInfo } = useUserContext();
  const showIATARate = Boolean(companyInfo?.hasIATARate);

  /**
   * Drops any IATA-keyed entry from a `headings`/columns array.
   *
   * A no-op when the company has a separate IATA rate, so a caller can apply it
   * unconditionally instead of branching at every column definition.
   */
  const omitIATAColumns = useCallback(
    (columns = []) =>
      showIATARate
        ? columns
        : (columns ?? []).filter((column) => column?.key !== IATA_RATE_FIELD),
    [showIATARate]
  );

  return { showIATARate, omitIATAColumns };
}
