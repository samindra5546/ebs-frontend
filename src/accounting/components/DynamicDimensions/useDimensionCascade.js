// --- third-party packages ---
import { useEffect } from 'react';

// --- @accounting module ---
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';

/**
 * The parent -> child dimension cascade a report filter form needs
 * (2026-11-05). Every report filter carried its own copy of this; new and
 * revamped filters use this one.
 *
 * - `getDimensionOptions(field)`: the field's options for its parent's
 *   current item.
 * - `handleDimensionChange(field, item)`: pass as the dropdown's
 *   onChangeHandler - clears everything below the field in this form and loads
 *   the children's options for the new item.
 * - `restoredDimensions` (`{ 'dimension_<id>': itemId }`, e.g. from
 *   useReportNavigation): values put back without the change handler, so
 *   their children's options are loaded here. Setting the values themselves
 *   stays with the caller.
 */
const useDimensionCascade = ({
  dimensionFields = [],
  watch,
  setValue,
  restoredDimensions = null
}) => {
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const clearChildren = (parentId) => {
    dimensionFields
      ?.filter((dimension) => dimension?.parentId === parentId)
      ?.forEach((child) => {
        setValue(`dimension_${child?.id}`, null);
        clearChildren(child?.id);
      });
  };

  const handleDimensionChange = async (dimension, item) => {
    clearChildren(dimension?.id);
    if (!item?.id) return;
    const children = dimensionFields?.filter(
      (child) => child?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, item?.id))
    );
  };

  const getDimensionOptions = (dimension) =>
    getOptions(dimension?.id, watch(`dimension_${dimension?.parentId}`));

  // Re-runs when `dimensionFields` arrive: after a page reload they are still
  // loading at mount. ensureOptions is cached, so re-runs are free.
  useEffect(() => {
    if (!restoredDimensions) return;
    dimensionFields.forEach((dimension) => {
      if (!dimension?.parentId) return; // roots are preloaded
      const parentItemId =
        restoredDimensions[`dimension_${dimension.parentId}`];
      if (parentItemId) ensureOptions(dimension.id, parentItemId);
    });
  }, [restoredDimensions, dimensionFields, ensureOptions]);

  return { getDimensionOptions, handleDimensionChange };
};

export default useDimensionCascade;
