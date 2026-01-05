import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const TextAreaInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  rowNumber = 4,
  placeholder = null,
  readOnly = false,
  hideErrorMessage = false
}) => {
  const getPlaceholderTextFromName = (name) => {
    const lastName = (name || '').trim().split('.').pop().trim();
    return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
  };

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, ...field }, fieldState: { error } }) => (
        <Fragment>
          <textarea
            className="form-control"
            rows={rowNumber}
            id={`input-${name}`}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
            {...field}
            value={value ?? ''}
            readOnly={readOnly}
          />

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

export default TextAreaInputController;
