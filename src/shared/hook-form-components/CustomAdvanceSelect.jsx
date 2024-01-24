import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import FormLabel from '../components/FormLabel';

const CustomAdvanceSelect = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  placeholder = '',
  hideLabel = false,
  isRequired = false,
  isLoading = false,
  isMultiSelect = false,
  isSearchable = true,
  isClearable = true,
  isCreatable = false,
  inlineLabel = true,
  customStyles = {},
  getOptionLabel = (opt) =>
    'label' in opt
      ? opt.label
      : 'displayName' in opt
      ? opt.displayName
      : opt?.name,
  getOptionValue = (opt) => ('value' in opt ? opt.value : opt?.id),
  onChange,
  onCreateOption,
  onSearch = (newValue, action) => {},
  onBlur,
  separator = 'between',
  position = '4/8', // 4 columns for label & 8 columns for field
  ...otherProps
}) => {
  const [localOptions, setLocalOptions] = useState(options);
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const handleCreateOption = (newValue, handler) => {
    if (newValue?.trim() == '') return;
    const newOpt = {
      label: newValue,
      value: newValue.toLowerCase().replace(/\W/g, '')
    };
    setLocalOptions((prevState) => [...prevState, newOpt]);

    if (onChange) {
      onChange(newOpt, { action: 'create' }, handler);
    } else {
      handler(newOpt);
    }
  };

  useEffect(() => {
    if (!options) return;
    setLocalOptions(options);
  }, [options]);

  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {!isCreatable ? (
                <Select
                  {...field}
                  id={name}
                  inputId={name}
                  onChange={
                    onChange
                      ? (selectedOption, triggeredAction) =>
                          onChange(
                            selectedOption,
                            triggeredAction,
                            field.onChange
                          )
                      : field.onChange
                  }
                  value={field.value ? field.value : null}
                  isLoading={isLoading}
                  isDisabled={isLoading}
                  isMulti={isMultiSelect}
                  isSearchable={isSearchable}
                  isClearable={isClearable}
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  options={options}
                  onInputChange={onSearch}
                  onBlur={onBlur ? onBlur : field.onBlur}
                  className="basic-multi-select"
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10,
                      ...customStyles
                    })
                  }}
                  {...otherProps}
                />
              ) : (
                <CreatableSelect
                  {...field}
                  id={name}
                  inputId={name}
                  onChange={
                    onChange
                      ? (selectedOption, triggeredAction) =>
                          onChange(
                            selectedOption,
                            triggeredAction,
                            field.onChange
                          )
                      : field.onChange
                  }
                  value={field.value ? field.value : null}
                  isLoading={isLoading}
                  isDisabled={isLoading}
                  isClearable={isClearable}
                  options={onCreateOption ? options : localOptions}
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  onCreateOption={
                    onCreateOption
                      ? onCreateOption
                      : (newValue) =>
                          handleCreateOption(newValue, field.onChange)
                  }
                  className="basic-multi-select"
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10,
                      ...customStyles
                    })
                  }}
                  {...otherProps}
                />
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomAdvanceSelect;

