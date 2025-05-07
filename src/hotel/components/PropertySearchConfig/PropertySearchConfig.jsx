import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import PageTitle from '../../../shared/components/Pagetitle';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import { usePutMutation, useGetQuery } from '../../../shared/api/Mutations';

export const PropertySearchConfig = () => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaveSuccess, setIsSaveSuccess] = useState(false);

  // validation schema
  const propertySearchConfigSchema = yup
    .object({
      currentDateBookable: yup
        .boolean()
        .required('Please specify if current date is bookable'),
      defaultBookingOffsetDays: yup
        .number()
        .typeError('Default booking date must be a number')
        .positive('Default booking date must be a positive number')
        .integer('Default booking date must be an integer')
        .min(1, 'Default booking date must be at least 1')
        .max(30, 'Default booking date cannot exceed 30')
        .required('Default booking date is required')
    })
    .required();

  // update mutation
  const { mutate: updateMutate, isLoading: configUpdateLoading } =
    usePutMutation(`/config/property_search`, {
      onSuccess: (response) => {
        setIsSaveSuccess(true);
        setIsEditMode(false);
        setCurrentValue(getValues());
      }
    });

  // get config
  const { data: propertySearchConfigData, isLoading: configDataLoading } =
    useGetQuery(`/config/property_search`, {
      onSuccess: (data) => {
        setValue('currentDateBookable', data?.currentDateBookable || false);
        setValue(
          'defaultBookingOffsetDays',
          data?.defaultBookingOffsetDays || 1
        );
        setCurrentValue({
          currentDateBookable: data?.currentDateBookable || false,
          defaultBookingOffsetDays: data?.defaultBookingOffsetDays || 1
        });
      }
    });

  // track current values
  const [currentValue, setCurrentValue] = useState({
    currentDateBookable: false,
    defaultBookingOffsetDays: 1
  });

  const {
    handleSubmit,
    setValue,
    getValues,
    control,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(propertySearchConfigSchema),
    defaultValues: currentValue,
    mode: 'onChange'
  });

  const handleReset = () => {
    reset(currentValue);
    setIsEditMode(false);
  };

  const onSubmit = (data) => {
    updateMutate(data);
  };

  // toggle edit mode
  const toggleEditMode = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsEditMode(!isEditMode);
  };

  return (
    <>
      <PageTitle
        activeMenu={'Property Search Configuration'}
        motherMenu="Hotel Configurations"
        pageContent="Property Search Configuration"
      />

      <div className="col-lg-12 row">
        <div className="card">
          <AppCardHeader title="Property Search Configuration" />

          <div className="card-body form-validation">
            {isEditMode ? (
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="col-lg-6 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Is Current Date Bookable"
                    name="currentDateBookable"
                    control={control}
                    options={[
                      { label: 'Yes', value: true },
                      { label: 'No', value: false }
                    ]}
                    defaultValue={currentValue.currentDateBookable}
                    isSwitchSingleItem
                    inlineLabel
                    isRequired
                  />

                  <div className="mt-3">
                    <CustomInput
                      name="defaultBookingOffsetDays"
                      label="Default Booking Date"
                      placeholder="Enter Default Booking Date"
                      isRequired
                      control={control}
                      type="number"
                      isNumberLeftAlign={true}
                    />
                  </div>
                </div>
                <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                  <CustomSubmit
                    isLoading={configUpdateLoading}
                    isUpdateMood={true}
                    onReset={handleReset}
                    isCancelButton={false}
                  />
                </div>
              </form>
            ) : (
              <div>
                <div className="col-lg-6">
                  <div className="form-group mb-3">
                    <div className="row align-items-center fs-5">
                      <div className="col-md-5">
                        <label className="form-label mb-0">
                          Is Current Date Bookable
                        </label>
                      </div>
                      <div className="col-md-7">
                        <div className="form-control-static d-block p-2 rounded">
                          {propertySearchConfigData?.currentDateBookable
                            ? 'Yes'
                            : 'No'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <div className="row align-items-center fs-5">
                      <div className="col-md-5">
                        <label className="form-label mb-0">
                          Default Booking Date
                        </label>
                      </div>
                      <div className="col-md-7">
                        <div className="form-control-static d-block p-2 rounded">
                          {propertySearchConfigData?.defaultBookingOffsetDays ||
                            1}{' '}
                          Days from current date
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={toggleEditMode}>
                    Edit
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PropertySearchConfig;

