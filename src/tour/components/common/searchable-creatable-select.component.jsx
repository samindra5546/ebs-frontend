import React from 'react';
import { Controller } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import { reactSelectStyles } from './searchable-select.component';

export const SearchableCreatableSelect = ({
  control,
  fieldName,
  label,
  isRequired,
  items,
  onChange,
  onCreateOption,
  customErrorMessage = ''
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
              <CreatableSelect
                inputId={fieldName}
                options={items}
                // {...field}
                // value={items?.find((c) => c.value === field.value)}
                // onChange={(val) => {
                //   onChange && onChange(val);
                //   field.onChange(val.value);
                // }}
                value={items?.find((c) => c?.value === field?.value) || null}
                onChange={(val) => {
                  onChange(val);
                  field.onChange(val?.value ? val.value : null);
                }}
                onCreateOption={onCreateOption}
                styles={reactSelectStyles}
                components={{
                  IndicatorSeparator: () => null
                }}
                isClearable
              />
              {(customErrorMessage || fieldState?.error) && (
                <p className="text-danger m-0">
                  {customErrorMessage ?? fieldState?.error?.message}
                </p>
              )}
            </>
          )}
        />
      </div>
    </div>
  );
};
