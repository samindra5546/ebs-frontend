// --- third-party packages ---
import { useMemo } from 'react';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { useSystemSetupStatus } from '@accounting/systemSetup/SystemSetupStatusProvider';

/**
 * Module-level so the "no data yet" case is a STABLE reference.
 *
 * With an inline `= []` default, every render where the query has not resolved
 * (still loading, or it errored) produced a brand-new array. That flowed through
 * both useMemos and gave `dimensionFields` a new identity on every render — and
 * any consumer with `dimensionFields` in a useEffect dependency array that also
 * calls setState then re-renders forever. See VoucherTypeParticularMapCreate's
 * `[operationVoucherTypeList, dimensionFields]` effect.
 */
const NO_DIMENSIONS = [];

/**
 * @param {object}          [options]
 * @param {boolean}         [options.ordered=true]   parent-before-child order
 * @param {'auto'|'always'} [options.hierarchy='auto']
 *   'auto'   - dimension items cascade parent -> child only when the item
 *              mapping is configured (CommonSetup, see resolveDimensionMapping).
 *              Otherwise every field gets `parentId: null`, so each dimension
 *              loads all of its items and no selection filters another.
 *   'always' - the real dimension chain regardless. For the mapping screen,
 *              which is where the links are created.
 */
const useCompanyDimensions = ({ ordered = true, hierarchy = 'auto' } = {}) => {
  const { data, isLoading } = useGET(API.CompanyDimensions_DD);
  const { dimensionMapping } = useSystemSetupStatus();

  const followsMapping = hierarchy !== 'always';
  const isLinked = followsMapping ? dimensionMapping.isLinked : true;
  // Until CommonSetup answers, the fields are withheld and reported as loading,
  // so no screen mounts its dropdowns in one mode and then switches.
  const isModeKnown = !followsMapping || dimensionMapping.isKnown;

  const availableDimensions = Array.isArray(data?.data)
    ? data.data
    : NO_DIMENSIONS;

  const orderedDimensions = useMemo(() => {
    if (!ordered) return availableDimensions;

    const map = {};
    availableDimensions.forEach((item) => {
      map[item.id] = { ...item, children: [] };
    });

    let root = null;
    availableDimensions.forEach((item) => {
      if (!item.parentId) {
        root = map[item.id];
      } else {
        map[item.parentId]?.children?.push(map[item.id]);
      }
    });

    const result = [];
    const traverse = (node, level = 1) => {
      result.push({ ...node, level });
      node?.children?.forEach((child) => traverse(child, level + 1));
    };

    if (root) traverse(root);
    return result;
  }, [availableDimensions, ordered]);

  const dimensionFields = useMemo(() => {
    if (!isModeKnown) return NO_DIMENSIONS;

    return orderedDimensions.map((dimension, index) => ({
      label: dimension?.name,
      name: `dimension_${dimension?.id}`,
      id: dimension?.id,
      // Every consumer derives its cascade from this one value: which roots
      // preload, which children to clear and reload, which option list a
      // dropdown reads, the restore effects. Null makes every dimension a
      // root, i.e. flat. The dimension ORDER still follows the chain.
      parentId: isLinked ? dimension?.parentId : null,
      isDynamic: true,
      type: 'searchableDropdown',
      required: false,
      displayFieldNameKey: `dimension_${dimension?.id}_name`,
      displayOrder: 100 + index
    }));
  }, [orderedDimensions, isLinked, isModeKnown]);

  // Flat mode only: every dimension id in chain order. Voucher submits hand it
  // to buildDimensionItem, which sends the dimensions a row left empty as
  // nulls so the whole chain is in the payload. Null when linked.
  const flatDimensionIds = useMemo(
    () => (isLinked ? null : dimensionFields.map((field) => field.id)),
    [isLinked, dimensionFields]
  );

  return {
    availableDimensions,
    orderedDimensions,
    dimensionFields,
    flatDimensionIds,
    dimensionLoading: isLoading || !isModeKnown
  };
};

export default useCompanyDimensions;
