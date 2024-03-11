import React, { Fragment } from 'react';
import FormLabel from '../../../tour/components/common/FormLabel';
import { Controller } from 'react-hook-form';

const CustomAmountInput = ({
  control,
  name,
  label,
  placeholder,
  defaultValue,
  isRequired = false,
  conditions = {},
  currency = 'BDT'
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <div className="d-flex justify-content-between align-items-center gap-5">
            <div className="flex-fill">
              <FormLabel title={label} id={name} required={isRequired} />
            </div>
            <div className="flex-fill d-flex align-items-center gap-2">
              <input
                {...field}
                id={name}
                className={`form-control text-end ${
                  error?.message && 'border-danger'
                }`}
                placeholder={placeholder}
                style={{ maxWidth: '220px' }}
                {...conditions}
              />
            </div>
            <p className="mb-0">{currency}</p>
          </div>
          {error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default CustomAmountInput;

