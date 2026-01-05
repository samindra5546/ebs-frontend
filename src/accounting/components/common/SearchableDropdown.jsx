import React, { Fragment } from 'react'
import { Controller } from 'react-hook-form';
import Select from 'react-select';

import styles from "./SearchableDropdown.module.css";

function SearchableDropdown({
  error, 
  register,
  control, 
  placeholder, 
  options = [],
  errorText,
  disabled = false,
  className
}) {
  return (
    <Fragment>
      <Controller
        className="form-control select2"
        disabled={disabled}
        control={control}
        {...register}
        render={({ field }) => (
          <Select
            className={`fs-5 ${className ?? ""} ${styles.myFocus} select2`}
            placeholder={placeholder ?? "Select"}
            closeMenuOnSelect={false}
            options={options}
            isDisabled={disabled}
            {...field}
          />
        )}
      />
      {error && (
        <p className="text-danger m-0">{errorText}</p>
      )}
    </Fragment>
  )
}

export default SearchableDropdown