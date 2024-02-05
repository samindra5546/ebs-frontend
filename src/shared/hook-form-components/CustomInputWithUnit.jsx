import PropTypes from 'prop-types';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { numberFormat } from '../utils/numberFormat';

/**
 * @typedef {'start' | 'center' | 'end' | 'between' | 'around'} Separator
 */

/**
 * CustomInputWithUnit Component - A customizable input component using React Hook Form's Controller.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomInputWithUnit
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
 * />
 *
 * @param {Object}   props - The properties of the CustomInput component.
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
 * @param {boolean}  [props.isMultiline=false] - Whether the input is a multiline textarea.
 * @param {boolean}  [props.isFormattedValue=false] - Whether the input value is formatted (e.g., number formatting).
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isNumberLeftAlign=false] - Whether numbers should be left-aligned in the input field.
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
 * @returns {JSX.Element} - React component representing the CustomInputWithUnit.
 */

const CustomInputWithUnit = ({
  name,
  label = '',
  defaultValue,
  placeholder,
  unitOptions = [],
  control,
  isRequired = false,
  type = 'text',
  conditions = {},
  onChange,
  hideLabel = false,
  isLabelCenter = false,
  isFormattedValue = false,
  inlineLabel = true,
  isNumberLeftAlign = false,
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
}) => {
  const [unitError, setUnitError] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState(null);

  const unit = useWatch({ control, name: `${name}-unit` });

  const handleContextMenu = (event, handler) => {
    event.preventDefault();
    event.stopPropagation();
    setContextMenuPosition({
      xPos: event.pageX,
      yPos: event.pageY
    });
  };

  const handleCloseContextMenu = () => {
    setContextMenuPosition(null);
  };

  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (contextMenuPosition) {
        console.log('context menu close', contextMenuPosition);
        handleCloseContextMenu();
      }
    };

    window.addEventListener('click', handleClickOutside);

    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenuPosition]);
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
            <Fragment>
              <div className="d-flex ">
                <input
                  {...field}
                  id={name}
                  onChange={
                    onChange
                      ? (e) => onChange(e, unit, field.onChange)
                      : (e) => {
                          if (!unit) {
                            setUnitError(true);
                            return;
                          }
                          field.onChange(e);
                        }
                  }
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
                  style={{ borderStartEndRadius: 0, borderEndEndRadius: 0 }}
                  {...conditions}
                />
                <Controller
                  name={`${name}-unit`}
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <Fragment>
                      <div
                        className={`border ${
                          unitError
                            ? 'border-danger text-danger'
                            : 'border-primary'
                        } border-left-0 d-flex justify-content-center align-items-center p-2 fw-bold text-muted c-pointer`}
                        onClick={handleContextMenu}
                        style={{
                          borderRadius: '0 .625rem .625rem 0',
                          borderLeft: '0 !important',
                          minWidth: 40
                        }}>
                        {unit ? unit : '▼'}
                      </div>
                      {contextMenuPosition && (
                        <ContextMenu
                          xPos={contextMenuPosition.xPos}
                          yPos={contextMenuPosition.yPos}>
                          <ul>
                            {unitOptions.length > 0 ? (
                              unitOptions.map((u, i) => (
                                <li
                                  key={`${u?.value}-${i}`}
                                  className="px-3 py-1 border-bottom c-pointer"
                                  onClick={() => {
                                    field.onChange(u?.value);
                                    setUnitError(false);
                                  }}>
                                  {u?.label}
                                </li>
                              ))
                            ) : (
                              <li className="px-2 py-3">No option</li>
                            )}
                          </ul>
                        </ContextMenu>
                      )}
                    </Fragment>
                  )}
                />
              </div>
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomInputWithUnit;

// prettier-ignore
CustomInputWithUnit.propTypes = {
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

const ContextMenu = ({ xPos, yPos, children }) => {
  return (
    <div
      // className="context-menu"
      style={{
        position: 'fixed',
        top: yPos,
        left: xPos,
        border: '1px solid #ccc',
        backgroundColor: '#fff',
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)'
      }}>
      {children}
    </div>
  );
};

