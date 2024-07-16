import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const TextInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  type = 'text',
  placeholder = null,
  readOnly = false,
  hideErrorMessage = false,
  min = null,
  max = null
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
          <input
            type={type}
            className="form-control"
            id={`input-${name}`}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
            {...field}
            value={value ?? ''}
            min={min}
            max={type === 'number' ? max : null}
            maxLength={type === 'text' ? max : null}
            readOnly={readOnly}
            onKeyDown={(e) => {
              if (type === 'number') {
                if (['e', 'E'].includes(e.key)) {
                  e.preventDefault();
                }
              }
            }}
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

export default TextInputController;
