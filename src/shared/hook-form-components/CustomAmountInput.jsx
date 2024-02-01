import PropTypes from 'prop-types';
import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { numberFormat } from '../utils/numberFormat';

/**
 * CustomAmountInput Component - A customizable amount input component using React Hook Form's Controller.
 *
 * @component
 *
 * @example
 * // Example usage:
 * <CustomAmountInput
 *   name="amountInput"
 *   label="Enter Amount"
 *   value={50}
 *   placeholder="Enter amount"
 *   defaultValue=""
 *   isRequired={true}
 *   isFormattedValue={true}
 *   conditions={{ formattedValueOptions: { decimalPlaces: 2 } }}
 *   onChange={handleInputChange}
 *   currency="USD"
 * >
 *   {/* Additional components can be included here, e.g., icons, buttons, etc. *\/}
 * </CustomAmountInput>
 *
 * @param {Object}   props - The properties of the CustomAmountInput component.
 * @param {string}   props.name - The name for the input field.
 * @param {string}   props.label - The label for the input field.
 * @param {number}   [props.value=0] - The value for the input field.
 * @param {string}   props.placeholder - The placeholder text for the input field.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {boolean}  [props.isFormattedValue=false] - Whether the input value is formatted (e.g., number formatting).
 * @param {Object}   [props.conditions={}] - Additional conditions to be applied to the input field.
 * @param {Function} [props.onChange] - Callback function triggered on input change.
 * @param {string}   [props.currency='BDT'] - The currency symbol to display.
 * @param {*}        [props.children] - Additional components or elements that can be included within the input field.
 *
 * @returns {JSX.Element} - React component representing the CustomAmountInput.
 */

const CustomAmountInput = ({
  control,
  name,
  label,
  value = 0,
  placeholder,
  defaultValue,
  isRequired = false,
  isFormattedValue = false,
  conditions = {},
  onChange,
  currency = 'BDT',
  children
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <div className="d-flex justify-content-between align-items-center gap-5">
            <div className="flex-fill d-flex align-items-center gap-2">
              <label
                className={`form-label text-black fs-5 mb-0`}
                htmlFor={name}
                style={{ fontSize: 19 }}>
                {label}
                {isRequired ? (
                  <span className="text-danger ps-1">*</span>
                ) : (
                  <span className="text-danger ps-1">&nbsp; &nbsp;</span>
                )}
              </label>
              {children}
            </div>
            <div className="flex-fill d-flex align-items-center gap-2">
              <input
                {...field}
                value={
                  value && isFormattedValue
                    ? numberFormat(value, conditions?.formattedValueOptions)
                    : value && !isFormattedValue
                    ? value
                    : !value && isFormattedValue
                    ? numberFormat(
                        field.value,
                        conditions?.formattedValueOptions
                      )
                    : field.value
                }
                onChange={
                  onChange ? (e) => onChange(e, field.onChange) : field.onChange
                }
                onFocus={(e) =>
                  e.target?.value == 0 ? field.onChange('') : null
                }
                onBlur={(e) =>
                  e.target?.value == '' ? field.onChange(0) : null
                }
                type={isFormattedValue ? 'text' : 'number'}
                id={name}
                className={`form-control text-end ${
                  error?.message && 'border-danger'
                }`}
                placeholder={placeholder}
                style={{ maxWidth: '220px' }}
                {...conditions}
              />
              <p className="mb-0">{currency}</p>
            </div>
          </div>
          {error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default CustomAmountInput;

// prettier-ignore
CustomAmountInput.propTypes = {
  control         : PropTypes.object.isRequired,
  name            : PropTypes.string.isRequired,
  label           : PropTypes.string.isRequired,
  value           : PropTypes.number,
  placeholder     : PropTypes.string.isRequired,
  defaultValue    : PropTypes.any,
  isRequired      : PropTypes.bool,
  isFormattedValue: PropTypes.bool,
  conditions      : PropTypes.object,
  onChange        : PropTypes.func,
  currency        : PropTypes.string,
  children        : PropTypes.node
};

