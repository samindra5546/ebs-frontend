import PropTypes from 'prop-types';
import React, { useMemo } from 'react';
import Form from 'react-bootstrap/Form';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { customCheckConfirmation } from '../utils/swal';

const CustomConfirmationCheck = ({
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
  disabled = false,
  fieldName = '',
  callback,
  ...props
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
    const confirmChange = () => {
      if (
        (type === 'switch' && isSwitchSingleItem) ||
        (type === 'checkbox' && options.length === 1 && isSingleSelect)
      ) {
        handler(!prevState);
        return;
      } else if (
        (type === 'switch' && !isSwitchSingleItem) ||
        (type === 'checkbox' && options.length > 1 && isSingleSelect) ||
        type === 'radio'
      ) {
        handler(value);
        return;
      } else if (type === 'checkbox' && options.length > 1 && !isSingleSelect) {
        if (!Array.isArray(prevState)) {
          handler([value]);
        } else if (prevState.includes(value)) {
          handler(prevState.filter((item) => item != value));
        } else {
          handler([...prevState, value]);
        }
      }
    };

    customCheckConfirmation({
      fieldName: fieldName,
      status: prevState
    }).then((result) => {
      if (result.isConfirmed) {
        confirmChange();
        callback({
          type,
          prevState,
          value,
          handler
        });
      }
    });
  };

  return (
    <div
      className={`row justify-content-${separator} ${props?.className ? props.className : ''}`}>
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
            type !== 'checkbox' || isSingleSelect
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

export default CustomConfirmationCheck;

// prettier-ignore
CustomConfirmationCheck.propTypes = {
  name               : PropTypes.string.isRequired,
  control            : PropTypes.object.isRequired,
  defaultValue       : PropTypes.any,
  options            : PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      value: PropTypes.any
    })
  ),
  type               : PropTypes.oneOf(['checkbox', 'radio', 'switch']),
  position           : PropTypes.string,
  separator          : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  radioGap           : PropTypes.number,
  hideLabel          : PropTypes.bool,
  label              : PropTypes.string,
  inlineLabel        : PropTypes.bool,
  isRequired         : PropTypes.bool,
  isSingleSelect     : PropTypes.bool,
  isSwitchSingleItem : PropTypes.bool,
  onChange           : PropTypes.func,
  disabled           : PropTypes.bool
};

CustomConfirmationCheck.defaultProps = {
  disabled: false
};

