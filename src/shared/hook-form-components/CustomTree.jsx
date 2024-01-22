import React from 'react';
import Form from 'react-bootstrap/Form';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';

/**
 * onChange
 * @param ({
            type: "checkbox"
            prevState: field.value,
            value: item.value,
            handler: field.onChange
          }) 
 * @returns void
 */

const CustomTree = ({
  name,
  control,
  defaultValue,
  options = [], // [{label: "This is label", value: 1, checked: true}]
  type = 'checkbox', // 'checkbox' | 'radio' | 'switch'
  hideLabel = false,
  label = '',
  isRequired = false,
  isShowAsGroupName = false,
  onChange
}) => {
  // Actions
  const updateNestedValue = (obj, keys, value, handler, index = 0) => {
    if (index === keys.length - 1) {
      // Update the value when the last key is reached

      index === 0
        ? (obj[Number(keys[index])].checked = value)
        : (obj['options'][Number(keys[index])].checked = value);
    } else {
      // Continue recursively for nested properties
      updateNestedValue(
        index === 0
          ? obj[Number(keys[index])]
          : obj['options'][Number(keys[index])],
        keys,
        value,
        handler,
        index + 1
      );
    }

    handler(obj);
  };

  const checkValue = (obj, keys, index = 0) => {
    if (index === keys.length - 1) {
      // Update the value when the last key is reached

      return index === 0
        ? obj?.[Number(keys[index])]?.checked
        : obj?.['options']?.[Number(keys[index])]?.checked;
    } else {
      // Continue recursively for nested properties
      checkValue(
        index === 0
          ? obj?.[Number(keys[index])]
          : obj?.['options']?.[Number(keys[index])],
        keys,
        index + 1
      );
    }
  };

  return (
    <div className="row justify-content-between align-items-center">
      {!hideLabel && (
        <div className={'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div className={'col-lg-12'}>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue ?? options}
          render={({ field, fieldState: { error } }) => (
            <div className="py-2">
              {field.value?.map((item, index) => (
                <div className="row mb-5" key={`root-${index}`}>
                  <SingleOption
                    rootOptions={options}
                    name={`${name}.${index}`}
                    data={item}
                    error={error}
                    field={field}
                    type={type}
                    isShowAsGroupName={isShowAsGroupName}
                    handleCheckboxChange={updateNestedValue}
                    checkValue={checkValue}
                    onChange={onChange}
                  />
                </div>
              ))}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default CustomTree;

const SingleOption = ({
  name,
  rootOptions,
  data,
  type,
  field,
  error,
  isShowAsGroupName,
  handleCheckboxChange,
  checkValue,
  onChange
}) => {
  return (
    <>
      <Form.Check
        {...field}
        type={type}
        name={name.split('.')[0]}
        id={`${name}`}
        label={data.label}
        hidden={data?.options?.length && isShowAsGroupName}
        className={`${
          isShowAsGroupName ? 'fs-3 pb-2 mb-2 ps-0 border-bottom' : ''
        }`}
        isInvalid={!!error}
        onChange={() => {
          const [_, ...keys] = name.split('.');
          if (onChange) {
            onChange(field.value, keys, !data?.checked, field.onChange);
            return;
          }
          handleCheckboxChange(
            field.value,
            keys,
            !data?.checked,
            field.onChange
          );
        }}
        checked={data?.checked}
      />

      {data?.options?.length > 0 &&
        data.options.map((opt, idx) => (
          <div key={idx} className="col-lg-3">
            <SingleOption
              data={opt}
              error={error}
              field={field}
              type={type}
              name={`${name}.${idx}`}
              rootOptions={rootOptions}
              handleCheckboxChange={handleCheckboxChange}
              checkValue={checkValue}
              onChange={onChange}
            />
          </div>
        ))}
    </>
  );
};

