import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import FormLabel from '../components/FormLabel';

const CustomSelect = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  placeholder = '',
  hideLabel = false,
  isRequired = false,
  conditions = {},
  isMultiSelect = false,
  inlineLabel = true,
  handleChange,
  isOptionDisabled = (option, selectValue) => false,
  handleSearch = (newValue, action) => {},
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : `col-lg-12 ${!inlineLabel ? 'mb-2' : ''}`}>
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
              {isMultiSelect ? (
                <Select
                  {...field}
                  id={name}
                  onChange={
                    handleChange
                      ? (value) => handleChange(value, field.onChange)
                      : field.onChange
                  }
                  onInputChange={handleSearch}
                  value={field.value ? field.value : []}
                  isMulti
                  options={options}
                  className="basic-multi-select"
                  isOptionDisabled={isOptionDisabled}
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10
                    })
                  }}
                  {...conditions}
                />
              ) : (
                <select
                  {...field}
                  id={name}
                  onChange={
                    handleChange
                      ? (event) => handleChange(event, field.onChange)
                      : field.onChange
                  }
                  onFocus={(e) => {
                    e.target.classList.contains('text-muted') &&
                      e.target.classList.remove('text-muted');
                  }}
                  onBlur={(e) => {
                    e.target.value == '' &&
                      e.target.classList.add('text-muted');
                    field.onBlur(e);
                  }}
                  {...conditions}
                  type="select"
                  className={`form-select ${
                    error?.message && 'border-danger'
                  } ${!field.value && 'text-muted'}`}>
                  <option value="" selected disabled hidden>
                    {placeholder || `Select...`}
                  </option>
                  {options?.length > 0 &&
                    options.map((item, index) => {
                      const value = 'value' in item ? item.value : item?.id;
                      const label =
                        'label' in item
                          ? item.label
                          : 'displayName' in item
                          ? item.displayName
                          : item?.name;
                      return (
                        <option
                          key={`${index}-${value}`}
                          value={value}
                          disabled={isOptionDisabled(
                            item,
                            JSON.parse(JSON.stringify(options))
                          )}>
                          {label}
                        </option>
                      );
                    })}
                </select>
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomSelect;

