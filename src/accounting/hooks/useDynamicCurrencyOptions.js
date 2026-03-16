import { useEffect, useMemo } from 'react';
import { getActiveBranch } from '../../utilities/localStorage';
import useBranches from '../pages/reports/useBranches';

const BDT_OPTION = { value: 'bdt', label: 'BDT' };
const USD_OPTION = { value: 'usd', label: 'USD' };

/**
 * Computes dynamic currency radio options based on selected branches.
 *
 * @param {Object} params
 * @param {Function} params.watch        - watch() from a useForm instance
 * @param {Function} params.setValue     - setValue() from the same useForm instance
 * @param {string}   [params.branchField='branchIds']   - form field name for branches
 * @param {string}   [params.currencyField='currencyCode'] - form field name for currency
 * @returns {{ currencyOptions: Array, isActiveBranchConsolidated: boolean, activeBranch: Object }}
 */

export default function useDynamicCurrencyOptions({
  watch,
  setValue,
  branchField = 'branchIds',
  currencyField = 'currencyCode'
}) {
  const { isActiveBranchConsolidated, activeBranch } = useBranches();

  const watchedBranches = watch(branchField);

  // Consolidated: BDT + USD always; add branch currency only if all selected branches share the same one
  const consolidatedOptions = useMemo(() => {
    if (!isActiveBranchConsolidated) return null;

    const branchArray = Array.isArray(watchedBranches) ? watchedBranches : [];

    const uniqueCurrencies = [
      ...new Set(
        (branchArray || [])
          ?.map((b) => b.branchCurrency?.toLowerCase())
          ?.filter(Boolean)
      )
    ];

    if (uniqueCurrencies.length === 1) {
      const branchCurrency = uniqueCurrencies[0];
      if (branchCurrency !== 'bdt' && branchCurrency !== 'usd') {
        return [
          { value: branchCurrency, label: branchCurrency.toUpperCase() },
          BDT_OPTION,
          USD_OPTION
        ];
      }
    }

    return [BDT_OPTION, USD_OPTION];
  }, [watchedBranches, isActiveBranchConsolidated]);

  // Non-consolidated: branch currency + BDT + USD, skip duplicates
  const nonConsolidatedOptions = useMemo(() => {
    const branchCurrency = activeBranch?.currencyCode?.toLowerCase();
    if (
      !branchCurrency ||
      branchCurrency === 'bdt' ||
      branchCurrency === 'usd'
    ) {
      return [BDT_OPTION, USD_OPTION];
    }

    return [
      { value: branchCurrency, label: branchCurrency.toUpperCase() },
      BDT_OPTION,
      USD_OPTION
    ];
  }, [activeBranch?.currencyCode]);

  // Reset currency when consolidated options change and current value becomes invalid
  useEffect(() => {
    if (!isActiveBranchConsolidated || !consolidatedOptions) return;

    const validValues = new Set(consolidatedOptions.map((o) => o?.value));
    const currentCurrency = watch(currencyField);

    if (currentCurrency && !validValues.has(currentCurrency)) {
      setValue(currencyField, consolidatedOptions[0]?.value || 'bdt');
    }
  }, [consolidatedOptions]);

  return {
    currencyOptions: isActiveBranchConsolidated
      ? consolidatedOptions
      : nonConsolidatedOptions
  };
}

