import { useEffect, useState } from 'react';
import { API } from '../../api/endpoints';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

const useDimensionOptions = ({ dimensions, watch, setValue }) => {
  const values = watch();

  const [optionsMap, setOptionsMap] = useState({});

  const getCacheKey = (dimensionId, parentValue) =>
    `${dimensionId}_${parentValue || 'root'}`;

  useEffect(() => {
    dimensions.forEach(async (dimension) => {
      if (!dimension?.id) return;

      const parentFieldName = dimension?.parentId
        ? `dimension_${dimension?.parentId}`
        : null;

      const parentId = parentFieldName && values[parentFieldName];

      // Child dimension but parent not selected yet
      if (dimension?.parentId && !parentId) {
        return;
      }

      const cacheKey = getCacheKey(dimension?.id, parentId);

      if (optionsMap[cacheKey]) {
        return;
      }

      try {
        const url = dimension?.parentId
          ? `${API.CompanyDimensionsItems_DD}?dimensionId=${dimension?.id}&parentId=${parentId}`
          : `${API.CompanyDimensionsItems_DD}?dimensionId=${dimension?.id}`;

        const response = await accountingAxiosInstance.get(url);

        setOptionsMap((prev) => ({
          ...prev,
          [cacheKey]: response?.data?.data || []
        }));
      } catch (error) {
        console.error(error);
      }
    });
  }, [dimensions, values]);

  const getOptions = (dimension) => {
    const parentFieldName = dimension?.parentId
      ? `dimension_${dimension?.parentId}`
      : null;

    const parentId = parentFieldName && values[parentFieldName];
    const cacheKey = getCacheKey(dimension?.id, parentId);

    console.log(optionsMap[cacheKey]);
    return optionsMap[cacheKey] || [];
  };

  const clearChildren = (parentId) => {
    const children = dimensions?.filter((d) => d?.parentId === parentId);

    children.forEach((child) => {
      // to set value as object need to change here
      setValue(`dimension_${child.id}`, null);
      clearChildren(child.id);
    });
  };

  return {
    getOptions,
    clearChildren
  };
};

export default useDimensionOptions;
