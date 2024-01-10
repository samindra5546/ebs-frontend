import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import FormLabel from '../components/FormLabel';

const CustomSearchable = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  placeholder = '',
  isRequired = false,
  conditions = {},
  isMultiSelect = false,
  inlineLabel = true,
  handleChange,
  handleSearch = (newValue, action) => {},
  handleBlur = () => {},
  labelCls = '',
  fieldCls = ''
}) => {
  return (
    <div className="row align-items-center">
      <div
        className={
          labelCls ? labelCls : inlineLabel ? 'col-lg-4' : 'col-lg-12'
        }>
        <FormLabel id={name} title={label} required={isRequired} />
      </div>
      <div
        className={
          fieldCls ? fieldCls : inlineLabel ? 'col-lg-8' : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              <Select
                {...field}
                id={name}
                onChange={
                  handleChange
                    ? (selectedOption, triggeredAction) =>
                        handleChange(
                          selectedOption,
                          triggeredAction,
                          field.onChange
                        )
                    : field.onChange
                }
                value={field.value ? field.value : null}
                isMulti={isMultiSelect}
                isSearchable
                options={options}
                onInputChange={handleSearch}
                onBlur={handleBlur}
                className="basic-multi-select"
                styles={{
                  control: (baseStyles, state) => ({
                    ...baseStyles,
                    borderColor: error?.message ? 'red' : 'var(--primary)',
                    borderRadius: 10
                  })
                }}
                {...conditions}
              />
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomSearchable;

