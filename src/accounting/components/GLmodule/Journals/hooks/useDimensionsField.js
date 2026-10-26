// --- third-party packages ---
import { useEffect } from 'react';

// --- @accounting module ---
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';

/**
 * Owns the dynamic (company) dimensions for the entry rows.
 *
 * - Loads the dimension field shapes (tree order) and their cascading options.
 * - On edit, pre-loads child options scoped to each row's parent value.
 * - Exposes handlers that cascade (load children) and clear descendants when a parent changes.
 */
export default function useDimensionsField({
  getValues,
  setValue,
  hasInvoiceId,
  invoiceEditData
}) {
  const { dimensionFields, flatDimensionIds } = useCompanyDimensions();
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  // edit mode: ensure child option lists exist for already-selected parents
  useEffect(() => {
    if (!hasInvoiceId || !dimensionFields?.length) return;

    const rows = getValues('transactionDetailsGlobals') || [];
    rows.forEach((row) => {
      dimensionFields.forEach((dim) => {
        if (!dim?.parentId) return;
        const parentValue = row?.[`dimension_${dim?.parentId}`];
        if (parentValue) ensureOptions(dim?.id, parentValue);
      });
    });
  }, [hasInvoiceId, invoiceEditData, dimensionFields]);

  const clearDimensionChildren = (parentId, fieldKey) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);

    children?.forEach((child) => {
      setValue(`${fieldKey}dimension_${child?.id}`, null);
      setValue(`${fieldKey}dimension_${child?.id}_name`, null);

      clearDimensionChildren(child?.id, fieldKey);
    });
  };

  const dimensionDropdownHandler = (selectedItem, formField, fieldKey) => {
    const { name = '' } = selectedItem ?? {};
    const { displayFieldNameKey = null } = formField ?? {};

    if (displayFieldNameKey)
      setValue(`${fieldKey}${displayFieldNameKey}`, name);
    clearDimensionChildren(formField?.id, fieldKey);
  };

  const handleDimensionChange = async (dimension, value) => {
    if (!value?.id) return;

    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );

    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  return {
    dimensionFields,
    flatDimensionIds,
    getOptions,
    ensureOptions,
    clearDimensionChildren,
    dimensionDropdownHandler,
    handleDimensionChange
  };
}
