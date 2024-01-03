import React, { Fragment, useCallback } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const SelectInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  options = [],
  readOnly = false,
  hideErrorMessage = false
}) => {
  const SelectOptions = useCallback(
    ({ value, ...field }) => {
      return (
        <select
          className="form-select"
          id={`input-${name}`}
          value={value ? value : ''}
          {...field}>
          <option value="" hidden>
            -- Select --
          </option>
          {options?.length ? (
            options.map(({ name = '', id = 0, hidden = false }) => (
              <option value={id} key={id} hidden={hidden}>
                {convertToTitleCase(name)}
              </option>
            ))
          ) : (
            <option value="" disabled className="text-center">
              No options available
            </option>
          )}
        </select>
      );
    },
    [options]
  );

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      disabled={readOnly}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          {SelectOptions(field)}

          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default SelectInputController;
