import React from 'react';
import AsyncSelect from 'react-select/async';
import { useApiContext } from '../../../shared/contexts/ApiClientContext';

/**
 *
 * @param {Object} params
 * @param {String} params.apiEndPoint
 * @param {Object} params.queryParam  key value pair like { isHajjUmrah: false, name: "Shourov" } etc.
 * @param {String} params.labelKeyName  the label key name from each of the response object
 * @param {String} params.valueKeyName  the value key name from each of the response object
 * @param {String} params.searchKeyName  the search key name that will show up as a query parameter
 * @param {Function} params.onSelect  the callback to fire after selecting an option
 * @returns
 */
const AppAsyncSelect = ({
  apiEndPoint,
  queryParam,
  labelKeyName,
  valueKeyName,
  searchKeyName,
  onSelect
}) => {
  const backend = useApiContext();

  const loadOptions = async (searchText) => {
    const searchParam = searchKeyName &&
      searchText && { [searchKeyName]: searchText };

    const { data: options } = await backend.axiosInstance.get(apiEndPoint, {
      params:
        queryParam && searchParam
          ? { ...queryParam, ...searchParam }
          : queryParam
            ? queryParam
            : searchParam
    });

    const refinedOptions = options?.map((eachOption) => ({
      label: eachOption?.[labelKeyName],
      value: eachOption?.[valueKeyName]
    }));

    return refinedOptions;
  };

  return (
    <AsyncSelect
      cacheOptions
      loadOptions={loadOptions}
      defaultOptions
      styles={{
        control: (baseStyles) => ({
          ...baseStyles,
          borderColor: 'var(--primary)',
          borderRadius: 10,
          width: '20rem'
        })
      }}
      isClearable
      onChange={(newValue, actionMeta) => onSelect(newValue, actionMeta)}
    />
  );
};

export default AppAsyncSelect;

