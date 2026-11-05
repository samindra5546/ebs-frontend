// --- third-party packages ---
import { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import useDimensionCascade from '@accounting/components/DynamicDimensions/useDimensionCascade';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';

// --- local ---
import useBranches from '../useBranches';

/**
 * Form plumbing both financial statement filters share: the form itself with
 * the branch/currency defaults, the currency options, and the dimension
 * cascade. Each statement passes its own schema and its own default values.
 *
 * Every filter owns ONE form. The old single component ran both statements'
 * forms side by side and the Balance Sheet's dimension cascade cleared the
 * Income Statement form's children - with one form per instance that mix-up
 * cannot happen.
 *
 * `restoredDimensions`: `{ 'dimension_<id>': itemId }` from useReportNavigation
 * when coming back from the GL Summary drill-down, else null.
 */
const useFinancialReportForm = ({
  schema,
  defaultValues,
  dimensionFields = [],
  restoredDimensions = null
}) => {
  const { isActiveBranchConsolidated, activeBranch, operationalBranchesOnly } =
    useBranches();

  // A function, not a constant, so Clear re-reads the branch state at click
  // time rather than reusing whatever it was at mount.
  const buildDefaults = () => ({
    ...defaultValues,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase(),
    branchIds: isActiveBranchConsolidated
      ? operationalBranchesOnly
      : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
  });

  const form = useForm({
    resolver: yupResolver(schema),
    defaultValues: buildDefaults()
  });
  const { watch, setValue, reset } = form;

  const { currencyOptions } = useDynamicCurrencyOptions({ watch, setValue });

  // The hook loads restored values' children's options; the values themselves
  // are set by the effect below.
  const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
    dimensionFields,
    watch,
    setValue,
    restoredDimensions
  });

  // Back from GL Summary: put the saved dimension items back (2026-11-05 -
  // they used to be lost, so the report ran with them but the form showed
  // none and the next Generate dropped them).
  useEffect(() => {
    if (!restoredDimensions) return;
    Object.entries(restoredDimensions).forEach(([name, itemId]) =>
      setValue(name, itemId)
    );
  }, [restoredDimensions]);

  const resetToDefaults = () => reset(buildDefaults());

  return {
    form,
    currencyOptions,
    activeBranch,
    isActiveBranchConsolidated,
    getDimensionOptions,
    handleDimensionChange,
    resetToDefaults
  };
};

export default useFinancialReportForm;
