import React, { useEffect, useState } from 'react';
import {
  CustomInput,
  CustomAmountInput,
  CustomSelect,
  CustomSearchable,
  FormInput
} from '../../../shared/hook-form-components';
import { Button } from 'react-bootstrap';

import { useForm } from 'react-hook-form';
import { HotelLocationSchema } from './HotelLocationSchema';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useHotelPost,
  useHotelPut,
  useHotelQuery
} from '../../api/hotelQueryClient';
import { CreateOrBackToList } from '../../../shared/components/CustomTableActions';

const LocationSetup = () => {
  const { state } = useLocation();

  const [countryId, setCountryId] = useState(state?.country?.id ?? '');

  //country api
  const { data: countryResponse } = useHotelQuery(
    ['country'],
    `/location/countryDropdown`
  );

  // location create mutation
  const { mutate: locationCreateMutate } = useHotelPost('/location', {
    onSuccess: (data) => {
      // setLocationSetupId(data?.data?.id);
    }
  });

  // location upfate mutation
  const { mutate: locationUpdateMutate } = useHotelPut(
    `/location/${state?.id}`,
    {
      onSuccess: (data) => {
        // setLocationSetupId(data?.data?.id);
      }
    }
  );

  //edit data row response
  const { data: countryEditResponse } = useHotelQuery(
    ['editRow'],
    `/location/${state?.id}`
  );

  //city api
  const {
    data: cityResponse,
    refetch: cityRefetch,
    isLoading: cityIsLoading
  } = useHotelQuery(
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
    // defaultValues: formData,
    resolver: yupResolver(HotelLocationSchema)
  });

  const updateHandler = (data) => {
    // setLocationSetupId(data.id);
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
    if (state) {
      updateHandler(countryEditResponse);
    }
  }, [state, countryResponse, countryEditResponse,cityResponse]);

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

  console.log({countryEditResponse})

  //onSubmit
  const onSubmit = (value) => {
    {
      state ? locationUpdateMutate(value) : locationCreateMutate(value);
    }
    // setFormData((prevFormData) => ({
    //   ...prevFormData,
    //   ...value
    // }));
    // nextStep();
  };

  return (
    <div>
      <CreateOrBackToList path={'/hotel-location-List'} title={'Back To List'} />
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
                  isRequired
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Write Hotel Location Description"
                  // options={salesChannelList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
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
                  // options={countryList?.map((country) => ({
                  //   label: country?.name,
                  //   value: country?.id
                  // }))}
                />
              </div>
              <div className="col-lg-6 mb-sm-3">
                <CustomInput
                  name="longitude"
                  control={control}
                  placeholder="Enter the Longitude"
                  label="Longitude"
                  // options={inheritFromVisaNameList}
                  // handleChange={handleInheritFrom}
                  // handleSearch={(value, action) => setInheritFromText(value)}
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
                  isRequired
                  placeholder="Enter Local Currency"
                  name="localCurrency"
                  control={control}
                  label="Local Currency"
                  // options={visaModeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  placeholder="Enter Language"
                  name="localLanguage"
                  control={control}
                  label="Language"
                  // options={visaTypeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  placeholder="Write Weather Information"
                  name="weather"
                  control={control}
                  label="Weather"
                  // options={entryTypeList?.map((item) => ({
                  //   label: item?.name,
                  //   value: item?.id
                  // }))}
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
                  // options={countryResponse}
                  handleChange={handleCountryChange}
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="cityId"
                  control={control}
                  label="City"
                  placeholder="Select Location Country"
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
                        getValues('isActive') != undefined
                          ? getValues('isActive')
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

            {/* <DevTool control={control} placement="bottom-left" /> */}
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2">
          <Button variant="secondary" type="submit" className="px-5">
            {state ? 'Update' : 'Save'}
          </Button>
          <Button
            style={{
              backgroundColor: '#FFFFFF',
              color: '#362465',
              border: '1px solid #777777',
              fontWeight: 'bold'
            }}
            variant="secondary"
            type="submit"
            onClick={() => reset()}
            className="px-5">
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
};

export default LocationSetup;
