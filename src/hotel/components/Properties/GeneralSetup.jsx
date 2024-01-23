import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomFileUpload from '../../../shared/hook-form-components/CustomFileUpload';

const GeneralSetup = () => {
  const [generalSetupDefault, setGeneralSetupDefault] = useState({});
  const generalSetupSchema = yup.object().shape({
    name: yup.string().required('Property name is required'),
    propertyTypeId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .typeError('Property type is required')
      .required('Property type is required'),
    locationId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .typeError('Location is required')
      .required('Location is required'),
    countryId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .typeError('Location is required')
      .required('Location is required'),
    cityId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .typeError('Location is required')
      .required('Location is required'),
    address: yup.string().required('Area is required'),
    latitude: yup.string().required('Latitude is required'),
    longitude: yup.string().required('Longitude is required')
  });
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
            isRequired
          />
          <CustomSelect
            control={control}
            name="propertyTypeId"
            label="Property Type"
            placeholder="Select property type"
            options={[]}
            position="3"
            isRequired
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
            name="numberOfFloor"
            label="Total Number of Floors"
            placeholder="Total number of floors"
          />
          <CustomInput
            control={control}
            name="numberOfRoom"
            label="Total Number of Rooms"
            placeholder="Total number of rooms"
          />

          <CustomFileUpload
            control={control}
            name="logo"
            label="Hotel Logo"
            btnText="Choose / Drop Logo"
            height={80}
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <h4>Location Details</h4>
          <hr />
          <CustomSelect
            control={control}
            name="locationId"
            options={[]}
            label="Location"
            isRequired
          />
          <CustomSelect
            control={control}
            name="countryId"
            options={[]}
            label="Country"
            conditions={{ disabled: true }}
            isRequired
          />
          <CustomSelect
            control={control}
            name="cityId"
            options={[]}
            label="City"
            conditions={{ disabled: true }}
            isRequired
          />
          <CustomInput
            control={control}
            name="address"
            label="Area"
            placeholder="Area"
            isRequired
          />
          <CustomInput
            control={control}
            name="road"
            label="Road/Village/thana"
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

