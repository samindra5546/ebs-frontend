import React, { useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import { FixedSizeList } from 'react-window';
import { convertToTitleCase } from '../../../utilities/helperUtils';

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
  isClearable = false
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
  value = ''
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
      components={{ MenuList: VirtualizedReactSelectMenu }}
      menuPortalTarget={window?.document?.body}
      closeMenuOnSelect={false}
      hideSelectedOptions={false}
    />
  );
};

const VirtualizedReactSelectMenu = ({
  options = [],
  children = [],
  getValue
}) => {
  const optionHeight = 35;
  const value = getValue();

  const childrenLength = children?.length || 0;
  const listHeight = childrenLength < 6 ? childrenLength * optionHeight : 200;

  const valueId = Array.isArray(value) ? value[0]?.id : value?.id;
  const selectedOptionIndex = options?.findIndex((o) => o?.id === valueId) || 0;

  const initialScrollOffset =
    Math.max(0, selectedOptionIndex - 3) * optionHeight;

  if (!Array.isArray(children) || children?.length === 0) {
    return (
      <div className="p-2 text-light text-center">
        <small>No options available</small>
      </div>
    );
  }

  return (
    <FixedSizeList
      className="select__menu__list"
      height={listHeight + 2}
      itemSize={optionHeight}
      itemCount={children.length}
      initialScrollOffset={initialScrollOffset}>
      {({ index, style }) => <div style={style}>{children[index] || ''}</div>}
    </FixedSizeList>
  );
};

export default ReactSelectAllInputController;
