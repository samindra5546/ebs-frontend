import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomImageUpload,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import { generalSetupDefault, generalSetupSchema } from './GeneralSetupOptions';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import CustomTag from '../../../shared/components/tag/CustomTag';

const GeneralSetup = ({ property }) => {
  const [newLocation, setNewLocation] = useState(null);

  const { handleSubmit, setValue, control, setError } = useForm({
    mode: 'all',
    resolver: yupResolver(generalSetupSchema),
    defaultValues: generalSetupDefault
  });

  const [countryId, cityId] = useWatch({
    control,
    name: ['countryId', 'cityId']
  });

  // Queries
  const { data: propertyTypeData } = useGetQuery(
    ['property-type'],
    '/propertyTypes'
  );
  const { data: countriesData } = useGetQuery(
    ['countries'],
    '/location/countryDropdown'
  );
  const { data: citiesData } = useGetQuery(
    ['cities'],
    '/location/cityDropdown',
    {
      enabled: !!countryId
    },
    {
      countryId
    }
  );
  const { data: locationsData } = useGetQuery(
    ['locations'],
    '/location/dropdownCountryCity',
    {
      enabled: !!countryId && !!cityId
    },
    {
      countryId,
      cityId
    }
  );

  const { mutate: PropertyMutation } = usePostMutation('/property', {
    onSuccess: () => console.log('property mutation success!')
  });

  const handleLocationCreate = (value, action, handler) => {
    if (action?.action == 'create') {
      setNewLocation([value]);
    }

    handler(value);
  };

  //   {
  //     message?: Message;
  //     type?: LiteralUnion<keyof RegisterOptions, string>;
  //     types?: MultipleFieldErrors;
  // }

  //   actions
  const onSubmit = (data) => {
    if (!data?.locationId?.id) {
      setError(
        'locationId',
        { message: 'Destination is required, if new click "Add Destination"' },
        { shouldFocus: true }
      );
      return;
    }

    const { logo, ...form } = data;
    console.log({ logo });
    const formData = new FormData();
    formData.append(
      'request',
      JSON.stringify({
        ...form,
        locationId: form?.locationId?.id,
        logoPath: logo?.path,
        mapLink: `https://www.google.com/maps/search/?api=1&query=${form?.latitude},${form?.longitude}`
      })
    );
    formData.append('logoImage', logo, logo?.path);

    PropertyMutation(formData);
  };

  useEffect(() => {
    if (!property) return;
    setValue('name', property?.label);
  }, [property]);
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
            isRequired
            conditions={{ disabled: true }}
          />
          <CustomInput
            control={control}
            name="owner"
            label="Property Owner"
            placeholder="Property owner"
          />
          <CustomSelect
            control={control}
            name="propertyTypeId"
            label="Property Type"
            placeholder="Select property type"
            options={propertyTypeData}
            isRequired
          />
          <CustomInput
            control={control}
            name="startRating"
            label="Property Rating"
            placeholder="Property rating"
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
            type="number"
            isNumberLeftAlign
          />
          <CustomInput
            control={control}
            name="numberOfRoom"
            label="Total Number of Rooms"
            placeholder="Total number of rooms"
            type="number"
            isNumberLeftAlign
          />

          {/* <CustomFileUpload
            control={control}
            name="logo"
            label="Hotel Logo"
            btnText="Choose / Drop Logo"
            height={80}
          /> */}

          <CustomImageUpload
            control={control}
            name="logo"
            label="Property Logo"
            btnText="Browse Logo"
            isRequired
            cardSize="100%/150px"
            imageViewStyles={{ maxHeight: '350px', overflowY: 'scroll' }}
            // isDisabled
            // isLoading
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <h4>Location Details</h4>
          <hr />
          <CustomSelect
            control={control}
            name="countryId"
            options={countriesData}
            label="Country"
            isRequired
          />
          <CustomSelect
            control={control}
            name="cityId"
            options={citiesData}
            label="District"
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
          <div>
            <CustomAdvanceSelect
              control={control}
              name="locationId"
              options={locationsData}
              label="Destination"
              onChange={handleLocationCreate}
              isRequired
              isCreatable
              // getOptionLabel={(opt) => opt?.displayName}
              // getOptionValue={(opt) => opt?.id}
            />
            {newLocation && (
              <div className="d-flex justify-content-end mt-2">
                <button className="btn btn-outline-primary" type="button">
                  Add Destination
                </button>
              </div>
            )}
          </div>
          <CustomInput
            control={control}
            name="description"
            label="Description"
            placeholder="Enter a description..."
            isMultiline
            conditions={{ rows: 3 }}
          />
          <div className="row">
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
      <div className="row">
        <div className="col-6 row">
          <div className="col-4">
            <CustomTag
              count={0}
              isActive={false}
              type="Test"
              // label="Test Tag"
            />
          </div>
          <div className="col-4">
            <CustomTag
              count={99}
              isActive={true}
              type="Test"
              label="Test Tag"
            />
          </div>
          <div className="col-4">
            <CustomTag
              count={20}
              isActive={false}
              type="Test"
              label="Test Tag"
            />
          </div>
          <CustomImageUpload
            control={control}
            name="testImagesUpload"
            label="Upload Images"
            nestedKey=""
          />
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

