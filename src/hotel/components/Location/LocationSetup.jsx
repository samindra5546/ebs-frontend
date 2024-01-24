import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

import { useForm } from 'react-hook-form';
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

const LocationSetup = () => {
  const { state } = useLocation();

  const [countryId, setCountryId] = useState(state?.country?.id ?? '');
  const [editableRowId, setEditableRowId] = useState(null);

  //country api
  const { data: countryResponse } = useGetQuery(
    ['country'],
    `/location/countryDropdown`
  );

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: locationSaveLoading } =
    usePostMutation('/location', {
      onSuccess: (response) => {
        console.log({ response });
        setEditableRowId(response?.data?.data);
      }
    });

  // location upfate mutation
  const { mutate: locationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutMutation(
      state ? `/location/${state?.id}` : `/location/${editableRowId}`,
      {
        onSuccess: (updateresponse) => {
          console.log({ updateresponse });
          setEditableRowId(updateresponse?.data?.data);
        }
      }
    );

  //edit data row response
  const { data: countryEditResponse } = useGetQuery(
    [`editRow ${editableRowId}` ],
    state ? `/location/${state?.id}` : `/location/${editableRowId}`,
    {
      onSuccess: (res) => {
        console.log({res})
        updateHandler(res);
      },
      enabled: !!state?.id || !!editableRowId
    }
  );

  //city api
  const {
    data: cityResponse,
    refetch: cityRefetch,
    isLoading: cityIsLoading
  } = useGetQuery(
    [`city + ${countryId}`],
    `/location/cityDropdown?countryId=${countryId}`,
    {
      enabled: !!countryId
    }
  );

  const {
    register,
    handleSubmit,
    control,
    getValues,
    watch,
    reset,
    formState: { errors },
    setValue
  } = useForm({
    mode: 'all',
    defaultValues: {
      locationName: '',
      description: '',
      locationMapLink: '',
      localLanguage: '',
      weather: '',
      latitude: '',
      longitude: '',
      countryId: '',
      cityId: ''
    },
    resolver: yupResolver(HotelLocationSchema)
  });

  const updateHandler = (data) => {
    setValue('locationName', data?.locationName);
    setValue('description', data?.description);
    setValue('latitude', data?.latitude);
    setValue('longitude', data?.longitude);
    setValue('locationMapLink', data?.locationMapLink);
    setValue('localCurrency', data?.localCurrency);
    setValue('localLanguage', data?.localLanguage);
    setValue('weather', data?.weather);
    setValue('isActive', data?.isActive);
    setValue('countryId', data?.countryId);
    setCountryId(data?.countryId);
    setValue('cityId', data?.cityId);
  };

  useEffect(() => {
    if (state || editableRowId) {
      updateHandler(countryEditResponse);
    }
  }, [
    state,
    countryResponse,
    countryEditResponse,
    cityResponse,
    editableRowId
  ]);

  useEffect(() => {
    if (state && watch('cityId')) {
      setValue('cityId', countryEditResponse?.cityId);
      // setValue("countryId", state?.country?.id)
    }
  }, [state, cityResponse]);

  const handleCountryChange = (e, handler) => {
    const selectedType = e.target.value;
    setCountryId(e?.target?.value);
    setValue('cityId', '');
    handler(selectedType);
  };

  //onSubmit
  const onSubmit = (value) => {
    {
      state || editableRowId
        ? locationUpdateMutate(value)
        : locationCreateMutate(value);
    }
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Hotel Location Setup'}
        motherMenu="Hotel Location"
        pageContent={'Hotel Location Setup : Hotel Location'}
        // isBack
      />
      <CreateOrBackToList path={'/hotel-location-List'} type="list" />
      <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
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
                  options={cityResponse?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6">
                <div className="text-nowrap d-flex gap-2 align-items-center">
                  <label
                    role="button"
                    className="col-lg-4 col-form-label user-select-none text-dark fw-bold"
                    htmlFor="isActive">
                    Status
                  </label>
                  <div className="col-lg-6 form-check form-switch">
                    <input
                      defaultChecked={
                        watch('isActive') != undefined
                          ? watch('isActive')
                          : true
                      }
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label mx-2">
                      {getValues('isActive') == true ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <Button
            variant="secondary"
            disabled={locationUpdateLoading || locationSaveLoading}
            type="submit"
            className="px-5">
            {state || editableRowId
              ? locationUpdateLoading
                ? 'Updating'
                : 'Update'
              : locationSaveLoading
                ? 'Saving'
                : 'Save'}
          </Button>
          <Button
            style={{
              backgroundColor: '#FFFFFF',
              color: '#362465',
              border: '1px solid #777777',
              fontWeight: 'bold'
            }}
            variant="secondary"
            type="button"
            onClick={() => {
              state || editableRowId
                ? updateHandler(countryEditResponse)
                : reset();
            }}
            className="px-5">
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LocationSetup;
