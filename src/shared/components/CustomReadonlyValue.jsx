import PropTypes from 'prop-types';
import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import FormLabel from './FormLabel';

/**
 * CustomReadonlyValue Component - A customizable select component using React Hook Form's Controller.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomReadonlyValue
 *   value="city"
 *   label="Select City"
 *   hideLabel={false}
 *   isRequired={true}
 *   conditions={{ isDisabled: false }}
 *   inlineLabel={true}
 *   separator="between"
 *   position="4/8"
 * />
 *
 * @param {Object}   props - The properties of the CustomReadonlyValue component.
 * @param {string}   props.value - The value of the input field.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {boolean}  [props.isLabelCenter=false] - Whether to center the label with input field.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {Object}   [props.conditions={}] - Additional conditions to be applied to the input field.
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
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
 * @returns {JSX.Element} - React component representing the CustomReadonlyValue.
 */

const CustomReadonlyValue = ({
  value,
  label = '',
  hideLabel = false,
  isLabelCenter = false,
  isRequired = false,
  conditions = {},
  inlineLabel = true,
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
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
        <input
          value={value}
          disabled
          className={`form-control`}
          {...conditions}
        />
      </div>
    </div>
  );
};

export default CustomReadonlyValue;

// prettier-ignore
CustomReadonlyValue.propTypes = {
  name        : PropTypes.string.isRequired,
  label       : PropTypes.string,
  defaultValue: PropTypes.any,
  options     : PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.any.isRequired
    })
  ).isRequired,
  control         : PropTypes.object.isRequired,   // or PropTypes.instanceOf(Control)
  placeholder     : PropTypes.string,
  hideLabel       : PropTypes.bool,
  isRequired      : PropTypes.bool,
  conditions      : PropTypes.object,
  isMultiSelect   : PropTypes.bool,
  inlineLabel     : PropTypes.bool,
  handleChange    : PropTypes.func,
  isOptionDisabled: PropTypes.func,
  handleSearch    : PropTypes.func,
  separator       : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  position        : PropTypes.string
};

