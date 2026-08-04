import { useMemo } from 'react';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';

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

const useCompanyDimensions = ({ ordered = true } = {}) => {
  const { data, isLoading: dimensionLoading } = useGET(
    API.CompanyDimensions_DD
  );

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
    return orderedDimensions.map((dimension, index) => ({
      label: dimension?.name,
      name: `dimension_${dimension?.id}`,
      id: dimension?.id,
      parentId: dimension?.parentId,
      isDynamic: true,
      type: 'searchableDropdown',
      required: false,
      displayFieldNameKey: `dimension_${dimension?.id}_name`,
      displayOrder: 100 + index
    }));
  }, [orderedDimensions]);

  return {
    availableDimensions,
    orderedDimensions,
    dimensionFields,
    dimensionLoading
  };
};

export default useCompanyDimensions;

