import React, { Fragment, useState } from 'react';
import { Controller } from 'react-hook-form';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const PasswordInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  placeholder = null,
  hideErrorMessage = false
}) => {
  const [passwordView, setPasswordView] = useState(false);

  const getPlaceholderTextFromName = (name) => {
    const lastName = (name || '').trim().split('.').pop().trim();
    return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
  };

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <div className="d-flex align-items-center gap-2 position-relative">
            <input
              type={!passwordView ? 'password' : 'text'}
              className="form-control"
              id={`input-${name}`}
              placeholder={placeholder ?? getPlaceholderTextFromName(name)}
              {...field}
            />

            {Boolean(field.value) && (
              <button
                className="show-hide-password p-2 c-pointer"
                onClick={() => setPasswordView((state) => !state)}
                type="button">
                {passwordView ? (
                  <AiFillEye className="fs-3 text-primary" />
                ) : (
                  <AiFillEyeInvisible className="fs-3 text-primary" />
                )}
              </button>
            )}
          </div>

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

export default PasswordInputController;
