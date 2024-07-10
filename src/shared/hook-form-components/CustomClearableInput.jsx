import PropTypes from 'prop-types';
import React from 'react';
import { Controller } from 'react-hook-form';

/**
 * CustomClearableInput Component - A clerable input component using React Hook Form's Controller.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomClearableInput
 *   name="username"
 *   placeholder="Enter your username"
 *   control={controlInstance}
 *   handleClear={handleClearCallback}
 *   handleSubmit={handleSubmitCallback}
 * />
 *
 * @param {Object}   props - The properties of the CustomClearableInput component.
 * @param {string}   props.name - The name of the input field.
 * @param {string}   [props.placeholder] - The placeholder text for the input field.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {Function} props.handleClear - Callback function that clears the value of the input
 * @param {Function} props.handleSubmit - Callback function that handles the submit action when the 'Enter' key is pressed
 * @returns {JSX.Element} - React component representing the CustomClearableInput.
 */

const CustomClearableInput = ({
  name,
  placeholder,
  control,
  handleClear,
  handleSubmit
}) => {
  return (
    <div className="row">
      <div>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <div className="position-relative">
              {field.value && (
                <div
                  role="button"
                  className="position-absolute bg-white d-flex justify-content-center align-items-center rounded-1 border border-dark"
                  style={{
                    top: '50%',
                    right: '1rem',
                    transform: 'translateY(-50%)',
                    width: '1rem',
                    height: '1rem'
                  }}
                  onClick={() =>
                    typeof handleClear === 'function' && handleClear()
                  }>
                  <i className="fa-solid fa-xmark text-dark"></i>
                </div>
              )}

              <input
                {...field}
                id={name}
                onKeyUp={(e) =>
                  e.code === 'Enter' &&
                  typeof handleSubmit === 'function' &&
                  handleSubmit()
                }
                value={field.value ?? ''}
                placeholder={placeholder}
                className="form-control pe-5"
              />
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default CustomClearableInput;

// prettier-ignore
CustomClearableInput.propTypes = {
  name             : PropTypes.string.isRequired,
  placeholder      : PropTypes.string,
  control          : PropTypes.object.isRequired,   // or PropTypes.instanceOf(Control)
  handleClear      : PropTypes.func,
  handleSubmit     : PropTypes.func
};

