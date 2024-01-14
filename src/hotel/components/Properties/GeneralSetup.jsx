import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { CustomInput } from '../../../tour/components/hook-form-components';

const GeneralSetup = () => {
  const [generalSetupDefault, setGeneralSetupDefault] = useState({});
  const generalSetupSchema = yup.object().shape();
  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    trigger,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(generalSetupSchema),
    defaultValues: generalSetupDefault
  });

  //   actions
  const onSubmit = (data) => {
    console.log({ data });
  };
  return (
    <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
      <div className="row gy-5">
        <div className="col-lg-6 d-flex flex-column gap-3">
          <div>
            <h4>Property Details</h4>
            <hr />
          </div>
          <CustomInput
            control={control}
            name="name"
            label="Property Name"
            placeholder="Property name"
            position="3"
          />
          <CustomInput
            control={control}
            name="type"
            label="Property Type"
            placeholder="Property type"
            position="3"
          />
          <CustomInput
            control={control}
            name="rating"
            label="Property Rating"
            placeholder="Property rating"
            position="3"
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <div>
            <h4>Property Specifications</h4>
            <hr />
          </div>
          <CustomInput
            control={control}
            name="totalNumberOfFloors"
            label="Total Number of Floors"
            placeholder="Total number of floors"
          />
          <CustomInput
            control={control}
            name="totalNumberOfRooms"
            label="Total Number of Rooms"
            placeholder="Total number of rooms"
          />
          <CustomInput
            control={control}
            name="hotelLogo"
            label="Hotel Logo"
            placeholder="Hotel logo"
            type="number"
          />
        </div>
        <div className="col-lg-6">
          <h4>Property Details</h4>
          <hr />
        </div>
        <div className="col-lg-6">
          <h4>Property Details</h4>
          <hr />
        </div>
      </div>
    </form>
  );
};

export default GeneralSetup;

