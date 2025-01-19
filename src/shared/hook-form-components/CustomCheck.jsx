import PropTypes from 'prop-types';
import React, { useMemo } from 'react';
import Form from 'react-bootstrap/Form';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';

/**
 * CustomCheck Component - A customizable checkbox, radio, or switch input component.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomCheck
 *   name="myCheckbox"
 *   control={controlInstance}
 *   defaultValue={true}
 *   options={[{ label: "Option 1", value: 1 }, { label: "Option 2", value: 2 }]}
 *   type="checkbox"
 *   position="4/8"
 *   separator="between"
 *   hideLabel={false}
 *   label="Select Options"
 *   inlineLabel={false}
 *   isRequired={true}
 *   isSingleSelect={false}
 *   isSwitchSingleItem={false}
 *   onChange={handleCheckboxChange}
 *   disabled={false}
 * />
 *
 * @param {Object}   props - The properties of the CustomCheck component.
 * @param {string}   props.name - The name of the input field.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {Array}    [props.options] - An array of options for checkboxes, radios, or switches.
 * @param {string}   [props.type='radio'] - The type of input: 'checkbox', 'radio', or 'switch'.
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
 * @param {number}   [props.radioGap=2] - Gap between radio inputs if type is 'radio'.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {boolean}  [props.inlineLabel=false] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {boolean}  [props.isSingleSelect=false] - Whether only one option can be selected.
 * @param {boolean}  [props.isSwitchSingleItem=false] - Whether a switch should behave as a single-item switch.
 * @param {Function} [props.onChange] - Callback function triggered on input change.
 * @param {boolean}  [props.disabled=false] - Whether the input field is disabled.
 * @returns {JSX.Element} - React component representing the CustomCheck.
 */

const CustomCheck = ({
  name,
  control,
  defaultValue,
  options = [], // [{label: "This is label", value: 1}]
  type = 'radio', // 'checkbox' | 'radio' | 'switch'
  position = '4/8', // label 4 column and input box 8 column
  separator = 'between',
  radioGap = 2,
  hideLabel = false,
  label = '',
  inlineLabel = false,
  isRequired = false,
  isSingleSelect = false,
  isSwitchSingleItem = false,
  onChange,
  disabled = false
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  // Actions
  const handleChange = ({ type, value, prevState, handler }) => {
    if (
      (type == 'switch' && isSwitchSingleItem) ||
      (type == 'checkbox' && options.length === 1 && isSingleSelect)
    ) {
      handler(!prevState);
      return;
    } else if (
      (type == 'switch' && !isSwitchSingleItem) ||
      (type == 'checkbox' && options.length > 1 && isSingleSelect) ||
      type == 'radio'
    ) {
      handler(value);
      return;
    } else if (type == 'checkbox' && options.length > 1 && !isSingleSelect) {
      if (!Array.isArray(prevState)) {
        handler([value]);
      } else if (prevState.includes(value)) {
        handler(prevState.filter((item) => item != value));
      } else {
        handler([...prevState, value]);
      }
    }
  };
  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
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
          defaultValue={
            type != 'checkbox' || isSingleSelect
              ? defaultValue
              : Array.isArray(defaultValue)
                ? defaultValue
                : [defaultValue]
          }
          render={({ field, fieldState: { error } }) => (
            <div
              className={
                type === 'radio'
                  ? `d-flex align-items-center gap-${radioGap}`
                  : ``
              }>
              {options.length > 0 && isSwitchSingleItem ? (
                <Form.Check
                  key={`${name}`}
                  type={type}
                  name={name}
                  id={`${name}`}
                  label={
                    options.find((item) => item.value == field.value)?.label
                  }
                  isInvalid={!!error}
                  checked={field.value}
                  onChange={() =>
                    onChange
                      ? onChange({
                          type,
                          prevState: field.value,
                          value: field.value,
                          handler: field.onChange
                        })
                      : handleChange({
                          type,
                          prevState: field.value,
                          value: field.value,
                          handler: field.onChange
                        })
                  }
                  disabled={disabled}
                />
              ) : (
                options.map((item, index) => (
                  <Form.Check
                    key={`${name}-${index}-${item.value}`}
                    type={type}
                    name={name}
                    id={`${name}-${item.value}`}
                    label={item.label}
                    isInvalid={!!error}
                    checked={
                      Array.isArray(field.value)
                        ? field.value.findIndex((v) => v === item.value) != -1
                        : field.value == item.value
                    }
                    onChange={() =>
                      onChange
                        ? onChange({
                            type,
                            prevState: field.value,
                            value: item.value,
                            handler: field.onChange
                          })
                        : handleChange({
                            type,
                            prevState: field.value,
                            value: item.value,
                            handler: field.onChange
                          })
                    }
                    disabled={disabled}
                  />
                ))
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default CustomCheck;

// prettier-ignore
CustomCheck.propTypes = {
  name        : PropTypes.string.isRequired,
  control     : PropTypes.object.isRequired,
  defaultValue: PropTypes.any,
  options     : PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      value: PropTypes.any
    })
  ),
  type              : PropTypes.oneOf(['checkbox', 'radio', 'switch']),
  position          : PropTypes.string,
  separator         : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  radioGap          : PropTypes.number,
  hideLabel         : PropTypes.bool,
  label             : PropTypes.string,
  inlineLabel       : PropTypes.bool,
  isRequired        : PropTypes.bool,
  isSingleSelect    : PropTypes.bool,
  isSwitchSingleItem: PropTypes.bool,
  onChange          : PropTypes.func,
  disabled          : PropTypes.bool
};

CustomCheck.defaultProps = {
  disabled: false
};
