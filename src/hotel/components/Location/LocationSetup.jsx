import React, { useEffect, useState } from 'react';
import {
  CustomCheck,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

import { useForm, useWatch } from 'react-hook-form';
import { HotelLocationSchema } from './HotelLocationSchema';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocation } from 'react-router-dom';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

const LocationSetup = () => {
  const { state } = useLocation();

  const [locationId, setLocationId] = useState('');
  const [currentValue, setCurrentValue] = useState(
    state
      ? state
      : {
          id: '',
          locationName: '',
          description: '',
          locationMapLink: '',
          localLanguage: '',
          weather: '',
          latitude: '',
          longitude: '',
          countryId: '',
          cityId: '',
          isActive: true
        }
  );
  const { handleSubmit, control, reset, setValue } = useForm({
    mode: 'all',
    defaultValues: currentValue,
    resolver: yupResolver(HotelLocationSchema)
  });

  const countryWatch = useWatch({
    name: 'countryId',
    control,
    defaultValue: currentValue.countryId,
    exact: true
  });

  const formWatch = useWatch({
    control,
    exact: true
  });


  //country api
  const { data: countryResponse } = useGetQuery(
    ['country'],
    `/location/countryDropdown`
  );

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: locationSaveLoading } =
    usePostMutation('/location', {
      onSuccess: (response) => {
        setLocationId(response?.data?.data);
        // setValue('id', response?.data?.data);
      }
    });

  // location upfate mutation
  const { mutate: locationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutMutation(`/location`);

  //city api
  const { data: cityResponse, isLoading: cityIsLoading } = useGetQuery(
    [`city `],
    `/location/cityDropdown`,
    {
      enabled: !!countryWatch,
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    },
    {
      countryId: countryWatch
    }
  );

  const handleCountryChange = (e, handler) => {
    setValue('cityId', '');
    handler(e);
  };

  //onSubmit
  const onSubmit = (value) => {
    value.id
      ? locationUpdateMutate(value, value.id)
      : locationCreateMutate(value);
  };

  // console.log({ state, locationId, currentValue });
  console.log({ currentValue });

  // const cityList = [...cityResponse];

  return (
    <div>
      <PageTitle
        activeMenu={'Hotel Location Setup'}
        motherMenu="Hotel Location"
        pageContent={'Hotel Location Setup : Hotel Location'}
        // isBack
      />
      <CreateOrBackToList path={'/hotel-location-List'} type="list" />
      <form id="hotelLocationForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Hotel Location Setup</h4>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="locationName"
                  control={control}
                  label="Location Name"
                  placeholder="Write Location Name"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Write Hotel Location Description"
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  name="latitude"
                  placeholder="Enter the Latitude"
                  control={control}
                  label="Latitude"
                />
              </div>
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  name="longitude"
                  control={control}
                  placeholder="Enter the Longitude"
                  label="Longitude"
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="locationMapLink"
                  control={control}
                  label="Location Map Link"
                  placeholder="Put Location Map Link Here"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  placeholder="Enter Local Currency"
                  name="localCurrency"
                  control={control}
                  label="Local Currency"
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  placeholder="Enter Language"
                  name="localLanguage"
                  control={control}
                  label="Language"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  placeholder="Write Weather Information"
                  name="weather"
                  control={control}
                  label="Weather"
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="countryId"
                  control={control}
                  label="Location Country"
                  placeholder="Select Location Country"
                  options={countryResponse?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                  handleChange={handleCountryChange}
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="cityId"
                  control={control}
                  label="City"
                  placeholder="Select Location City"
                  options={cityResponse}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6">
                <CustomCheck
                  defaultValue={true}
                  type="switch"
                  label="Status"
                  name="isActive"
                  control={control}
                  options={[
                    { label: 'Active', value: true },
                    { label: 'Inactive', value: false }
                  ]}
                  isSwitchSingleItem
                  inlineLabel
                />
              </div>
            </div>
          </div>
        </div>

        <div className="">
          <CustomSubmit
            updateMood={!!state || !!locationId}
            loading={locationUpdateLoading || locationSaveLoading}
            onReset={() => {
              reset({});
            }}
          />
        </div>
      </form>
    </div>
  );
};

export default LocationSetup;
