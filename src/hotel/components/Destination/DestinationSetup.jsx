import React, { useState } from 'react';
import {
  CustomCheck,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import { useWatch } from 'react-hook-form';
import { HotelDestinationSchema } from './HotelDestinationSchema';
import { useLocation } from 'react-router-dom';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

const DestinationSetup = () => {
  const { state } = useLocation();

  const [locationId, setLocationId] = useState('');
  const [countryId, setCountryId] = useState('');
  const [currentValue, setCurrentValue] = useState(
    state
      ? state
      : {
          id: '',
          name: '',
          description: '',
          locationMapLink: '',
          localLanguage: '',
          weather: '',
          latitude: '',
          longitude: '',
          countryId: '',
          cityId: '',
          districtOrProvinceOrStateId: '',
          isActive: true
        }
  );
  const { handleSubmit, control, reset, setValue, getValues } = useHookForm({
    defaultValues: currentValue,
    schema: HotelDestinationSchema
  });

  const countryWatch = useWatch({
    name: 'countryId',
    control,
    defaultValue: currentValue.countryId,
    exact: true
  });

  //country api
  const { data: countryResponse } = useGetQuery(
    ['country'],
    `/destination/countryDropdown`
  );

  // destination create mutation
  const { mutate: destinationCreateMutate, isLoading: destinationSaveLoading } =
    usePostMutation('/destination', {
      onSuccess: (response) => {
        setLocationId(response?.data?.data);
        setValue('id', response?.data?.data);
        setCurrentValue(getValues());
      }
    });

  // destination update mutation
  const { mutate: destinationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutMutation(`/destination`, {
      onSuccess: () => {
        setCurrentValue(getValues());
      }
    });

  //city api
  const { data: cityResponse } = useGetQuery(
    [`city + ${countryId}`],
    `/destination/cityDropdown`,
    {
      enabled: !!countryId || !!state?.countryId,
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
  //state or province api
  const { data: stateProvinceData } =
    useGetQuery(
      [`stateorProvince + ${countryId}`],
      `/propertyState/dropdown`,
      {
        enabled: !!countryId || !!state?.countryId
        // select: (data) =>
        //   data?.map((item) => ({
        //     label: item?.name,
        //     value: item?.id
        //   }))
      },
      {
        countryId: countryWatch
      }
    );

  const handleCountryChange = (e, handler) => {
    setCountryId(e.target.value);
    setValue('cityId', '');
    handler(e);
  };

  //onSubmit
  const onSubmit = (value) => {
    value.id ? destinationUpdateMutate(value) : destinationCreateMutate(value);
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Hotel Destination Setup'}
        motherMenu="Hotel Destination"
        pageContent={'Hotel Destination Setup : Hotel destination'}
        // isBack
      />
      <CreateOrBackToList path={'/hotel-destination-list'} type="list" />
      <form id="hotelLocationForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="fw-bold">Hotel Destination Setup</h4>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="name"
                  control={control}
                  label="Destination Name"
                  placeholder="Write destination Name"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  name="description"
                  control={control}
                  label="Description"
                  placeholder="Write Hotel destination Description"
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="countryId"
                  control={control}
                  label="Destination Country"
                  placeholder="Select destination Country"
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
                  placeholder="Select destination City"
                  options={cityResponse}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="locationMapLink"
                  control={control}
                  label="Destination Map Link"
                  placeholder="Put destination Map Link Here"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  name="districtOrProvinceOrStateId"
                  options={stateProvinceData}
                  control={control}
                  label="District/Province/State"
                  placeholder="Select District/Province"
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
                <CustomInput
                  placeholder="Enter Local Currency"
                  name="localCurrency"
                  control={control}
                  label="Local Currency"
                />
              </div>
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
            isUpdateMood={!!state || !!locationId}
            isLoading={locationUpdateLoading || destinationSaveLoading}
            onReset={() => reset(currentValue)}
          />
        </div>
      </form>
    </div>
  );
};

export default DestinationSetup;
