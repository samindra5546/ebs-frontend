import React, { Fragment, useMemo } from 'react';
import FormLabel from '../components/FormLabel';
import { Controller } from 'react-hook-form';

const CustomToggleButton = ({
  name,
  label = '',
  defaultValue,
  control,
  isRequired = false,
  conditions = {},
  onChange,
  hideLabel = false,
  // isMultiline = false,
  inlineLabel = true,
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
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              <div className="form-check form-switch">
                <input
                  {...field}
                  onChange={
                    onChange
                      ? (e) => onChange(e, field.onChange)
                      : field.onChange
                  }
                  {...conditions}
                  style={{ marginLeft: '-20px' }}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="status"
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

export default CustomToggleButton;
