import React from 'react';
import { CustomSelect } from '../../../shared/hook-form-components';

const PropertyData = ({control, index, handleDayChange, propertyDates}) => {
  return (
    <div className="row">
      <div className="col-md-6">
        <CustomSelect
          control={control}
          // defaultValue={stepOneData?.selectionOfDays}
          name={`configurationDetails.${index}.departureDay`}
          label="Departure Days"
          options={propertyDates?.map((d) => ({
            value: d.value,
            label: d.name
          }))}
          isRequired
          // isOptionDisabled={handleOptionDisabled}
          handleChange={handleDayChange}
        />
        
      </div>
    </div>
  );
};

export default PropertyData;
