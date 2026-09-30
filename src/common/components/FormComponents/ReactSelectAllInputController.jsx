// --- third-party packages ---
import React, { useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';

// --- other modules ---
import VirtualizedMenuList from '@/common/components/CustomInputComponents/VirtualizedMenuList';
import { convertToTitleCase } from '@/utilities/helperUtils';

// wrapper controller
function ReactSelectAllInputController({
  control = {},
  name = '',
  options = [],
  readOnly = false,
  isLoading = false,
  defaultValue = [],
  hideErrorMessage = false,
  labelKey = 'name',
  valueKey = 'id',
  isClearable = false,
  // 'auto' | true | false - see VirtualizedMenuList.
  virtualize = 'auto'
}) {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        return (
          <>
            <ReactSelectAllInput
              id={`input-${name}`}
              isClearable={isClearable}
              isLoading={isLoading}
              labelKey={labelKey}
              readOnly={readOnly}
              valueKey={valueKey}
              options={options}
              onChange={onChange}
              value={value}
              virtualize={virtualize}
            />

            {!hideErrorMessage && error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </>
        );
      }}
    />
  );
}

// main controller
const ReactSelectAllInput = ({
  id = '',
  className = '',
  options = [],
  isLoading = false,
  readOnly = false,
  isClearable = false,
  labelKey = 'name',
  valueKey = 'id',
  onChange = () => {},
  value = '',
  virtualize = 'auto'
}) => {
  const selectAllOption = useMemo(
    () => ({
      [valueKey]: 'select-all',
      [labelKey]: 'Select All'
    }),
    [valueKey, labelKey]
  );

  const enhancedOptions = useMemo(() => {
    return [selectAllOption, ...options];
  }, [options, selectAllOption]);

  const getOptionLabel = useMemo(
    () => (option) => {
      if (option?.[valueKey] === 'select-all') return 'Select All';
      return convertToTitleCase(option?.[labelKey]);
    },
    [labelKey, valueKey]
  );

  const getOptionValue = useMemo(
    () => (option) => option?.[valueKey],
    [valueKey]
  );

  const placeholder = 'Select one or more';

  const selectedOption = useMemo(() => {
    if (!value) return [];
    return value;
  }, [value]);

  const handleSelectChange = (newValue) => {
    if (newValue?.some((option) => option[valueKey] === 'select-all')) {
      const allSelected = options.length === (value?.length || 0);
      if (allSelected) {
        onChange([]);
      } else {
        onChange(options);
      }
    } else {
      onChange(newValue || []);
    }
  };

  return (
    <Select
      isMulti={true}
      virtualize={virtualize}
      inputId={id ? `input-${id}` : null}
      classNamePrefix="select"
      className={className}
      placeholder={placeholder}
      isClearable={isClearable}
      isLoading={isLoading}
      isDisabled={readOnly}
      options={enhancedOptions}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
      onChange={handleSelectChange}
      value={selectedOption}
      components={{ MenuList: VirtualizedMenuList }}
      menuPortalTarget={window?.document?.body}
      closeMenuOnSelect={false}
      hideSelectedOptions={false}
    />
  );
};

export default ReactSelectAllInputController;
