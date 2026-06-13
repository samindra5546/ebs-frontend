import { useCallback, useEffect, useRef, useState } from 'react';
import { API } from '../../api/endpoints';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

const useDimensionOptions = ({ dimensions }) => {
  const [optionsMap, setOptionsMap] = useState({});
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
      if (optionsMap[cacheKey]) {
        return optionsMap[cacheKey];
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
    [getCacheKey, optionsMap]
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
