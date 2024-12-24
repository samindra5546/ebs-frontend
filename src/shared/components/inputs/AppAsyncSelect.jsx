import React, { useState } from 'react';
import Select from 'react-select';
import { useGetQuery } from '../../api/Mutations';
import { useDebounce } from '../../hooks/useDebounce';

/**
 *
 * @param {Object} params
 * @param {String} params.apiEndPoint
 * @param {Object} params.queryParam  key value pair like { isHajjUmrah: false, name: "Shourov" } etc.
 * @param {String} params.labelKeyName  the label key name from each of the response object
 * @param {String} params.valueKeyName  the value key name from each of the response object
 * @param {String} params.searchKeyName  the search key name that will show up as a query parameter
 * @param {Function} params.onSelect  the callback to fire after selecting an option
 * @param {Object} params.value  the callback to fire after selecting an option
 * @returns
 */
const AppAsyncSelect = ({
  apiEndPoint,
  queryParam,
  labelKeyName,
  valueKeyName,
  searchKeyName,
  onSelect,
  value
}) => {
  const [searchText, setSearchText] = useState('');
  const [options, setOptions] = useState([]);

  const debouncedSearchText = useDebounce(searchText);

  const { isLoading } = useGetQuery(
    [apiEndPoint, debouncedSearchText],
    apiEndPoint,
    {
      onSuccess: (data) => {
        setOptions(
          data?.map((eachOption) => ({
            label: eachOption?.[labelKeyName],
            value: eachOption?.[valueKeyName]
          }))
        );
      }
    },
    {
      ...queryParam,
      ...(searchKeyName && debouncedSearchText
        ? { [searchKeyName]: debouncedSearchText }
        : {})
    }
  );

  return (
    <Select
      options={options}
      onChange={(newValue, actionMeta) => onSelect(newValue, actionMeta)}
      value={value}
      onInputChange={(inputText) => {
        if (inputText) {
          setOptions([]);
          setSearchText(inputText);
        }
      }}
      isLoading={isLoading}
      isClearable
      styles={{
        control: (baseStyles) => ({
          ...baseStyles,
          borderColor: 'var(--primary)',
          borderRadius: 10,
          width: '20rem'
        })
      }}
    />
  );
};

export default AppAsyncSelect;

