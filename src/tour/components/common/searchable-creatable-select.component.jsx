import React from 'react';
import { Controller } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import { reactSelectStyles } from './searchable-select.component';

export const SearchableCreatableSelect = ({
  key,
  control,
  fieldName,
  label,
  isRequired,
  items,
  onChange,
  onCreateOption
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
          render={({
            field: { onChange: hookFormChange, name, onBlur, ref, value },
            fieldState
          }) => (
            <>
              <CreatableSelect
                key={key}
                inputId={fieldName}
                value={items?.find((c) => c.value === value)}
                options={items}
                ref={ref}
                onChange={(val) => {
                  onChange && onChange(val);
                  hookFormChange(val.value);
                }}
                onCreateOption={onCreateOption}
                name={name}
                onBlur={onBlur}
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
