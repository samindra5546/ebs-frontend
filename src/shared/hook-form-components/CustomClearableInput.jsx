import PropTypes from 'prop-types';
import React, { useMemo } from 'react';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { numberFormat } from '../utils/numberFormat';

/**
 * @typedef {'start' | 'center' | 'end' | 'between' | 'around'} Separator
 */

/**
 * CustomClearableInput Component - A customizable input component using React Hook Form's Controller.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomClearableInput
 *   name="username"
 *   label="Username"
 *   defaultValue=""
 *   placeholder="Enter your username"
 *   control={controlInstance}
 *   isRequired={true}
 *   type="text"
 *   conditions={{ readOnly: true }}
 *   onChange={handleInputChange}
 *   hideLabel={false}
 *   isMultiline={false}
 *   isFormattedValue={false}
 *   inlineLabel={true}
 *   isNumberLeftAlign={false}
 *   separator="between"
 *   position="4/8"
 *   handleClear={handleClearCallback}
 * />
 *
 * @param {Object}   props - The properties of the CustomClearableInput component.
 * @param {string}   props.name - The name of the input field.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {string}   [props.placeholder] - The placeholder text for the input field.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {string}   [props.type='text'] - The type of the input field ('text', 'number', etc.).
 * @param {Object}   [props.conditions={}] - Additional conditions to be applied to the input field.
 * @param {Function} [props.onChange] - Callback function triggered on input change.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {boolean}  [props.isLabelCenter=false] - Whether to center the label with input field.
 * @param {boolean}  [props.isMultiline=false] - Whether the input is a multiline textarea.
 * @param {boolean}  [props.isFormattedValue=false] - Whether the input value is formatted (e.g., number formatting).
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isNumberLeftAlign=false] - Whether numbers should be left-aligned in the input field.
 * @param {Function} props.handleClear - Callback function that clears the value of the input
 * @param {Function} props.handleSubmit - Callback function that handles the submit action when the 'Enter' key is pressed
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * // This means justify-content-start
 * ```
 * @param {string}   [props.position='4/8'] - Position of the component (columns).
 *
 * - The position prop specifies the number of columns for label and input field,
 *   formatted as 'label-columns/input-columns'.
 *
 * - Default value is '4/8', meaning 4 columns for the label and 8 columns for the input field.
 *
 * Example:
 * ```js
 * position="3/9"
 * // This means 3 columns for the label and 9 columns for the input field.
 * ```
 *
 * @returns {JSX.Element} - React component representing the CustomClearableInput.
 */

const CustomClearableInput = ({
  name,
  label = '',
  defaultValue,
  placeholder,
  control,
  isRequired = false,
  type = 'text',
  conditions = {},
  onChange,
  hideLabel = false,
  isLabelCenter = false,
  isMultiline = false,
  isFormattedValue = false,
  inlineLabel = true,
  isNumberLeftAlign = false,
  separator = 'between',
  position = '4/8', // 4 columns for label & 8 columns for field
  handleClear,
  handleSubmit
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  return (
    <div
      className={`row justify-content-${separator} ${
        isLabelCenter ? 'align-items-center' : ''
      }`}>
      {!hideLabel && (
        <div
          className={
            inlineLabel
              ? `col-lg-${positionValue[0]}`
              : `col-lg-12 ${!inlineLabel ? 'mb-2' : ''}`
          }>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <div className="position-relative">
              {field.value && (
                <div
                  role="button"
                  className="position-absolute"
                  style={{
                    top: '50%',
                    right: '1rem',
                    transform: 'translateY(-50%)'
                  }}
                  onClick={() => handleClear?.()}>
                  <i className="fa-solid fa-xmark text-dark px-2"></i>
                </div>
              )}

              {!isMultiline ? (
                <input
                  {...field}
                  id={name}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  onKeyUp={(e) => e.code === 'Enter' && handleSubmit?.()}
                  value={
                    isFormattedValue
                      ? numberFormat(field.value)
                      : field.value ?? ''
                  }
                  type={type}
                  placeholder={placeholder}
                  className={`form-control ${
                    error?.message && 'border-danger'
                  } ${
                    type === 'number' && !isNumberLeftAlign
                      ? 'text-end'
                      : 'text-start'
                  }`}
                  {...conditions}
                />
              ) : (
                <textarea
                  {...field}
                  id={name}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  onKeyUp={(e) => e.code === 'Enter' && handleSubmit?.()}
                  value={field?.value ?? ''}
                  rows={5}
                  type="text"
                  className="form-txtarea form-control"
                  placeholder={placeholder}
                  {...conditions}
                />
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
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
  label            : PropTypes.string,
  defaultValue     : PropTypes.any,
  placeholder      : PropTypes.string,
  control          : PropTypes.object.isRequired,   // or PropTypes.instanceOf(Control)
  isRequired       : PropTypes.bool,
  type             : PropTypes.string,
  conditions       : PropTypes.object,
  onChange         : PropTypes.func,
  hideLabel        : PropTypes.bool,
  isMultiline      : PropTypes.bool,
  isFormattedValue : PropTypes.bool,
  inlineLabel      : PropTypes.bool,
  isNumberLeftAlign: PropTypes.bool,
  separator        : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  position         : PropTypes.string,
};

