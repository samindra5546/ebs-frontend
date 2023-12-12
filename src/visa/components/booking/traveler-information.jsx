import React from 'react';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';

const TravelerInformation = ({ control, index, name, nationalities }) => {
  return (
    <div
      className={`row gy-3 rounded ${index > 0 && 'py-3 my-5'}`}
      style={{ background: '#FFFAFF' }}>
      <div className="col-lg-6">
        <CustomInput
          control={control}
          name={`${name}.${index}.travellerName`}
          label="Name"
          placeholder="Write name here"
          isRequired
        />
      </div>
      <div className="col-lg-6">
        <CustomDatePicker
          control={control}
          name={`${name}.${index}.dateOfBirth`}
          label="Date of Birth"
        />
        {/* <CustomInput
          control={control}
          name={`${name}.${index}.dateOfBirth`}
          label="Date of Birth"
          type="date"
        /> */}
      </div>
      <div className="col-lg-4">
        <CustomSelect
          control={control}
          defaultValue={''}
          name={`${name}.${index}.nationality`}
          label="Nationality"
          placeholder="Select nationality"
          inlineLabel={false}
          options={nationalities}
        />
      </div>
      <div className="col-lg-4">
        <CustomInput
          control={control}
          name={`${name}.${index}.passportNumber`}
          label="Passport Number"
          placeholder="123456"
          inlineLabel={false}
          isRequired
        />
      </div>
      <div className="col-lg-4">
        <CustomDatePicker
          control={control}
          name={`${name}.${index}.passportExpiryDate`}
          label="Passport Expiry Date"
          inlineLabel={false}
        />
        {/* <CustomInput
          control={control}
          name={`${name}.${index}.passportExpiryDate`}
          label="Passport Expiry Date"
          type="date"
          inlineLabel={false}
        /> */}
      </div>
    </div>
  );
};

export default TravelerInformation;

