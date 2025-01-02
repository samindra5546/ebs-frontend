import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { CustomInput } from '../../../shared/hook-form-components';

const PropertyName = ({ control, index }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `configurationDetails.${index}.propertyNames`
  });
  return (
    <>
      {fields.map((item, i) => (
        <div className="row" key={item.id}>
          <div className="col-lg-6 mb-3">
            <div>
              <CustomInput
                isRequired
                name={`configurationDetails.${index}.propertyNames.${i}.propertyName`}
                label={`${i + 1}. Property Name`}
                placeholder="Enter Property Name"
                control={control}
              />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="position-relative w-100 d-flex justify-content-end">
              <div className="d-flex justify-content-end">
                {fields.length > 1 && ( // Hide Remove button if only one field remains
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    style={{ width: '150px' }}
                    className="btn btn-danger m-2">
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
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
