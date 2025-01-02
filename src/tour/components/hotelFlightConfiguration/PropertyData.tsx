import React from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

const PropertyData = ({
  control,
  index,
  handleRateChange,
  propertyRateData,
  maxRatesDataLength
}) => {
  console.log('🚀 ~ index:', index);
  console.log('🚀 ~ maxRatesDataLength:', maxRatesDataLength);
  const { fields, append, remove } = useFieldArray({
    control,
    name: `configurationDetails.${index}.configurationDetailsRates`
  });

  const selectedRates =
    useWatch({
      control,
      name: `configurationDetails.${index}.configurationDetailsRates`
    }) || [];

  const propertyRateDataValues =
    propertyRateData?.map((d) => ({
      name: d.code,
      value: d.code
    })) || [];
  console.log('🚀 ~ propertyRateDataValues:', propertyRateDataValues);

  const getFilteredOptions = (currentIndex) => {
    console.log('🚀 ~ getFilteredOptions ~ currentIndex:', currentIndex);
    const selectedValues = selectedRates.map((item) => item?.rateTypeName);
    console.log('🚀 ~ getFilteredOptions ~ selectedValues:', selectedValues);
    return propertyRateDataValues.filter(
      (option) =>
        !selectedValues.includes(option.value) ||
        selectedRates[currentIndex]?.rateTypeName === option.value
    );
  };
  console.log('Current fields:', fields?.length);

  return (
    <div className="mt-4">
      {fields.map((item, i) => (
        <div key={item.id} className="row">
          <div className="col-md-2">
            <CustomSelect
              control={control}
              // defaultValue={
              //   propertyRateDataValues?.length > 0
              //     ? propertyRateDataValues[0].value
              //     : ''
              // }
              name={`configurationDetails.${index}.configurationDetailsRates[${i}].rateTypeName`}
              hideLabel
              options={getFilteredOptions(i).map((d) => ({
                value: d.value,
                label: d.name
              }))}
              handleChange={handleRateChange}
            />
          </div>
          <div className="col-md-4">
            <CustomInput
              control={control}
              name={`configurationDetails.${index}.configurationDetailsRates[${i}].rate`}
              hideLabel
              isNumberLeftAlign
              type="number"
              placeholder="Enter Amount"
            />
          </div>
          <div className="col-md-1">
            <div className="position-relative w-100 d-flex justify-content-end">
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="btn btn-danger">
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      <div className="d-flex justify-content-start">
        <button
          type="button"
          onClick={() =>
            append({ rate: null, rateTypeId: null, rateTypeName: '' })
          } // Add default values
          className="btn btn-primary mx-2 mb-2"
          disabled={fields.length >= maxRatesDataLength}>
          Add More
        </button>
      </div>
    </div>
  );
};

export default PropertyData;
