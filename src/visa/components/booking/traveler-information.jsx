import React from 'react';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';

const TravelerInformation = ({
  control,
  id,
  index,
  name,
  nationalities,
  remove,
  totalItems
}) => {
  return (
    <section
      key={id}
      className={`position-relative rounded py-4 px-3 ${
        index > 0 && 'py-3 my-5'
      }`}
      style={{ background: '#FFFAFF' }}>
      {totalItems != 1 && (
        <div className="position-absolute top-0 end-0">
          <button
            type="button"
            className="btn btn-danger shadow btn-xs sharp "
            onClick={() => remove(index)}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )}
      <div className={`row justify-content-between gy-3 mb-3`}>
        <div className="col-lg-6">
          <CustomInput
            control={control}
            name={`${name}.${index}.travellerName`}
            label="Name"
            placeholder="Write name here"
            inlineLabel={false}
            isRequired
          />
        </div>
        <div className="col-lg-6">
          <CustomInput
            control={control}
            name={`${name}.${index}.passportNumber`}
            label="Passport Number"
            placeholder="123456"
            inlineLabel={false}
            isRequired
            // labelCls="col-lg-5"
            // fieldCls="col-lg-7"
          />
        </div>
      </div>
      <div className={`row justify-content-between gy-3`}>
        <div className="col-lg-4">
          <CustomSelect
            control={control}
            defaultValue={''}
            name={`${name}.${index}.nationality`}
            label="Nationality"
            placeholder="Select nationality"
            inlineLabel={false}
            options={nationalities}
            // labelCls="col-lg-5"
            // fieldCls="col-lg-7"
          />
        </div>
        <div className="col-lg-4">
          <CustomDatePicker
            control={control}
            name={`${name}.${index}.dateOfBirth`}
            label="Date of Birth"
            max={new Date()}
            inlineLabel={false}
            dateOnly
          />
        </div>
        <div className="col-lg-4">
          <CustomDatePicker
            control={control}
            name={`${name}.${index}.passportExpiryDate`}
            label="Passport Expiry Date"
            min={new Date()}
            // labelCls="col-lg-5"
            // fieldCls="col-lg-7"
            inlineLabel={false}
            dateOnly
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
    </section>
  );
};

export default TravelerInformation;

