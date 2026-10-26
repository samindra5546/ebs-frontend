// --- third-party packages ---
import { useCallback, useEffect, useRef, useState } from 'react';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';

const useDimensionOptions = ({ dimensions }) => {
  const [optionsMap, setOptionsMap] = useState({});
  // "Already fetched" and "in flight" are both refs, not `optionsMap`: a closure
  // over state only sees new options after React re-renders, while the
  // in-flight flag clears the moment the request settles. An effect from a
  // render in between saw neither and fetched the same list again - common
  // once several dimensions preload at once (flat mode, useCompanyDimensions).
  const cacheRef = useRef({});
  const loadingRef = useRef({});

  const getCacheKey = useCallback(
    (dimensionId, parentId) => `${dimensionId}_${parentId || 'root'}`,
    []
  );

  const ensureOptions = useCallback(
    async (dimensionId, parentId = null) => {
      if (!dimensionId) return;

      const cacheKey = getCacheKey(dimensionId, parentId);

      // already cached
      if (cacheRef.current[cacheKey]) {
        return cacheRef.current[cacheKey];
      }

      // already loading
      if (loadingRef.current[cacheKey]) {
        return;
      }

      loadingRef.current[cacheKey] = true;

      try {
        const url = parentId
          ? `${API.CompanyDimensionsItems_DD}?dimensionId=${dimensionId}&parentId=${parentId}`
          : `${API.CompanyDimensionsItems_DD}?dimensionId=${dimensionId}`;

        const response = await accountingAxiosInstance.get(url);

        const options = response?.data?.data || [];

        cacheRef.current[cacheKey] = options;
        setOptionsMap((prev) => ({
          ...prev,
          [cacheKey]: options
        }));

        return options;
      } catch (error) {
        console.error(error);
      } finally {
        delete loadingRef.current[cacheKey];
      }
    },
    [getCacheKey]
  );

  const getOptions = useCallback(
    (dimensionId, parentId = null) => {
      const cacheKey = getCacheKey(dimensionId, parentId);

      return optionsMap[cacheKey] || [];
    },
    [optionsMap, getCacheKey]
  );

  // preload root dimensions once
  useEffect(() => {
    dimensions
      ?.filter((d) => !d?.parentId)
      ?.forEach((d) => {
        ensureOptions(d.id);
      });
  }, [dimensions, ensureOptions]);

  return {
    getOptions,
    ensureOptions,
    optionsMap
  };
};

export default useDimensionOptions;
