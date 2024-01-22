import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import FormLabel from '../../../shared/components/FormLabel';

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
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <h4>Location Details</h4>
          <hr />
          <CustomSelect
            control={control}
            name="country"
            options={[]}
            label="Country"
            isRequired
          />
          <CustomSelect
            control={control}
            name="district"
            options={[]}
            label="District"
            isRequired
          />
          <CustomInput
            control={control}
            name="area"
            label="Area"
            placeholder="Area"
            isRequired
          />
          <CustomInput
            control={control}
            name="road"
            label="Road/Village/Thana"
            placeholder="Road/Village/Thana"
          />
          <CustomInput
            control={control}
            name="latitude"
            label="Latitude"
            placeholder="Latitude"
            isRequired
          />
          <CustomInput
            control={control}
            name="longitude"
            label="Longitude"
            placeholder="Longitude"
            isRequired
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <h4>Nearby of Attractions/Checkpoints</h4>
          <hr />
          <CustomInput
            control={control}
            name="nearbyAttractions"
            label="Nearby of Attractions/Checkpoints"
            placeholder="Nearby of Attractions/Checkpoints"
          />
          <CustomInput
            control={control}
            name="distanceProperty"
            label="Distance from property"
            placeholder="Distance from property"
          />
          <CustomInput
            control={control}
            name="destination"
            label="Destination"
            placeholder="Destination"
          />
          <CustomInput
            control={control}
            name="description"
            label="Description"
            placeholder="Enter a description..."
            isMultiline
            conditions={{ rows: 3 }}
          />
          <div className="row align-items-center">
            <div className="col-4">
              <FormLabel title="Map Location" />
            </div>
            <div className="col-8">
              <div className="d-flex justify-content-center align-items-center py-5 border border-primary rounded">
                Map Location
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end align-items-center mt-5">
        <button type="submit" className="btn btn-primary">
          Submit
        </button>
      </div>
    </form>
  );
};

export default GeneralSetup;

