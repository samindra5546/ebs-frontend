import React from 'react';
import { useFieldArray, useFormState } from 'react-hook-form';
import { CustomInput } from '../../../shared/hook-form-components';

const PropertyName = ({ control, index }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `configurationDetails.${index}.propertyNames`
  });
  const { errors } = useFormState({
    control
  });

  return (
    <>
      <div className="row">
        {fields.map((item, i) => {
          const hasError =
            errors?.configurationDetails?.[index]?.propertyNames?.[i]
              ?.propertyName;
          return (
            <div
              className="col-lg-6 mb-3 position-relative min-h-[80px]"
              key={item.id}>
              <CustomInput
                isRequired
                name={`configurationDetails.${index}.propertyNames.${i}.propertyName`}
                label={`${i + 1}. Property Name`}
                placeholder="Enter Property Name"
                control={control}
              />

              <button
                type="button"
                className="btn btn-danger shadow btn-xs sharp position-absolute top-50"
                style={{
                  right: '1.4rem',
                  transform: hasError ? 'translateY(-100%)' : 'translateY(-50%)'
                }}
                onClick={() => remove(index)}
                disabled={fields.length === 1}>
                <i className="fa fa-trash"></i>
              </button>
            </div>
          );
        })}
      </div>
      <div className="d-flex justify-content-end">
        <button
          type="button"
          onClick={() => {
            append({
              propertyName: ''
            });
          }}
          style={{ width: '150px' }}
          className="btn btn-primary mx-2 mb=2">
          Add More
        </button>
      </div>
    </>
  );
};

export default PropertyName;
