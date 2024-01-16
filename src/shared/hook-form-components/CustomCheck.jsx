import React, { Fragment, useMemo } from 'react';
import FormLabel from '../components/FormLabel';
import { Controller } from 'react-hook-form';
import Form from 'react-bootstrap/Form';

const CustomCheck = ({
  name,
  control,
  defaultValue,
  options = [], // [{label: "This is label", value: 1}]
  type = 'radio', // 'checkbox' | 'radio' | 'switch'
  position = '4/8', // label 4 column and input box 8 column
  hideLabel = false,
  label = '',
  inlineLabel = false,
  isRequired = false,
  isSingleCheckbox = false,
  onChange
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
    if (type == 'switch') {
      handler(!prevState);
      return;
    } else if (type != 'checkbox' || isSingleCheckbox) {
      handler(value);
      return;
    }

    if (!Array.isArray(prevState)) {
      handler([value]);
    } else {
      if (prevState.includes(value)) {
        handler(prevState.filter((item) => item != value));
      } else {
        handler([...prevState, value]);
      }
    }
  };
  return (
    <div className="row justify-content-between align-items-center">
      {(!hideLabel || !label) && (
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
            type != 'checkbox' && isSingleCheckbox
              ? defaultValue
              : Array.isArray(defaultValue)
              ? defaultValue
              : [defaultValue]
          }
          render={({ field, fieldState: { error } }) => (
            <Form className="py-2">
              {options.length > 0 &&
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
                        ? onChange(item.value, field.onChange)
                        : handleChange({
                            type,
                            prevState: field.value,
                            value: item.value,
                            handler: field.onChange
                          })
                    }
                    // field.onChange(item.value)}
                  />
                ))}
              {/* <input
                  {...field}
                  value={
                    isFormattedValue ? numberFormat(field.value) : field.value
                  }
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  {...conditions}
                  id={name}
                  type={type}
                  className={`form-control ${
                    error?.message && 'border-danger'
                  } ${
                    type === 'number' && !isNumberLeftAlign
                      ? 'text-end'
                      : 'text-start'
                  }`}
                  placeholder={placeholder}
                /> */}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Form>
          )}
        />
      </div>
    </div>
  );
};

export default CustomCheck;

