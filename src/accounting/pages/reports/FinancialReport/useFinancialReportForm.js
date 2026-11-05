// --- third-party packages ---
import { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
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

  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const clearDimensionChildren = (parentId) => {
    dimensionFields
      ?.filter((dimension) => dimension?.parentId === parentId)
      ?.forEach((child) => {
        setValue(`dimension_${child?.id}`, null);
        clearDimensionChildren(child?.id);
      });
  };

  // A new parent item clears everything under it and loads its children's
  // options for the new parent.
  const handleDimensionChange = async (dimension, value) => {
    clearDimensionChildren(dimension?.id);
    if (!value?.id) return;
    const children = dimensionFields?.filter(
      (child) => child?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  const getDimensionOptions = (dimension) =>
    getOptions(dimension?.id, watch(`dimension_${dimension?.parentId}`));

  // Back from GL Summary: put the saved dimension items back (2026-11-05 -
  // they used to be lost, so the report ran with them but the form showed
  // none and the next Generate dropped them).
  useEffect(() => {
    if (!restoredDimensions) return;
    Object.entries(restoredDimensions).forEach(([name, itemId]) =>
      setValue(name, itemId)
    );
  }, [restoredDimensions]);

  // setValue skips handleDimensionChange, so a restored parent never loads its
  // children's options - load them here. Re-runs when `dimensionFields`
  // arrive: after a page reload they are still loading at mount (the same fix
  // the Trial Balance filter needed). ensureOptions is cached, so re-runs are
  // free.
  useEffect(() => {
    if (!restoredDimensions) return;
    dimensionFields.forEach((dimension) => {
      if (!dimension?.parentId) return; // roots are preloaded
      const parentItemId =
        restoredDimensions[`dimension_${dimension.parentId}`];
      if (parentItemId) ensureOptions(dimension.id, parentItemId);
    });
  }, [restoredDimensions, dimensionFields, ensureOptions]);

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
