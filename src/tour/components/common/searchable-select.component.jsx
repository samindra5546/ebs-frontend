import React from 'react';
import Select from 'react-select';
import { Controller } from 'react-hook-form';

// custom styles for react-select component
export const reactSelectStyles = {
  control: (styles) => ({
    ...styles,
    border: '1px solid #9568ff',
    '&:hover': { border: '1px solid #9568ff' },
    borderRadius: '0.625rem',
    minHeight: '38px',
    boxSizing: 'content-box'
  }),
  option: (styles) => ({ ...styles }),
  input: (styles) => ({ ...styles }),
  placeholder: (styles) => ({ ...styles }),
  singleValue: (styles) => ({ ...styles })
};

export const SearchableSelect = ({
  control,
  fieldName,
  label = 'Select One',
  isRequired = false,
  items = [],
  onChange = () => {},
  onInputChange = () => {}
}) => {
  return (
    <div className="form-group mb-3 row">
      <label className="col-lg-4 col-form-label" htmlFor={fieldName}>
        {label}
        {isRequired && <span className="text-danger">&nbsp;*</span>}
      </label>
      <div className="col-lg-6">
        <Controller
          control={control}
          name={fieldName}
          render={({ field, fieldState }) => (
            <>
              <Select
                inputId={fieldName}
                options={items}
                {...field}
                value={items.find((c) => c.value === field.value)}
                // onChange={(val) => {
                //   onChange && onChange(val);
                //   field.onChange(val.value);
                // }}
                onInputChange={onInputChange}
                isClearable
                styles={reactSelectStyles}
                components={{
                  IndicatorSeparator: () => null
                }}
              />
              {fieldState?.error && (
                <p className="text-danger m-0">{fieldState?.error?.message}</p>
              )}
            </>
          )}
        />
      </div>
    </div>
  );
};
