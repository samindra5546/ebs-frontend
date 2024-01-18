import React, { Fragment, useRef, useState } from 'react';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { useEffect } from 'react';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';

export const FacilityTypeSetup = () => {
  const { state } = useLocation();
  const inputFormRef = useRef(null);
  const navigate = useNavigate();
  const [facilityTypeId, setFacilityTypeId] = useState();

  const FacilityTypeSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Facility type name is required')
        .max(250, "Facility type name shouldn't be larger than 250 characters"),
      description: yup
        .string()
        .trim()
        .nullable()
        .max(250, "Description shouldn't be larger than 250 characters")
    })
    .required();

  // hook form
  const {
    handleSubmit,
    setValue,
    reset,
    control,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(FacilityTypeSchema),
    defaultValues: { isActive: true }
  });

  // facility type create mutation
  const { mutate: facilityTypeCreateMutate } = usePostMutation(
    `/facilityType`,
    {
      onSuccess: (response) => {
        console.log({ response });
        setFacilityTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
      }
    }
  );

  // facility type update mutation
  const { mutate: facilityTypeUpdateMutate } = usePutMutation(
    `/facilityType/${facilityTypeId}`,
    {
      onSuccess: (response) => {
        setFacilityTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
      }
    }
  );

  useEffect(() => {
    if (state) {
      facilityTypeUpdateHandler(state);
    }
  }, [state]);

  const handleFormSubmit = (data) => {
    if (facilityTypeId) {
      facilityTypeUpdateMutate({
        id: facilityTypeId,
        ...data
      });
    } else {
      facilityTypeCreateMutate(data);
    }
  };

  // facility type update handler
  const facilityTypeUpdateHandler = (data) => {
    setFacilityTypeId(data?.id);
    setFormValues(data);
  };

  const setFormValues = (data) => {
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const resetValues = () => {
    reset();
    console.log(getValues());
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Facility Type List / Facility Type Setup'}
        motherMenu="Hotel Service Configurations"
      />
      <div className="d-flex justify-content-between mb-4">
        <h2>Facility Type Setup</h2>
        <CreateOrBackToList
          path={'/hotel-facility-type-list'}
          type={facilityTypeId ? 'Create' : 'Update'}
        />
      </div>

      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-8">
                  <CustomInput
                    label="Name"
                    placeholder="Facility Type Name"
                    name="name"
                    control={control}
                    isRequired
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-8">
                  <CustomInput
                    label="Description"
                    placeholder="Facility Type Description"
                    name="description"
                    control={control}
                    isMultiline
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-8 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Status"
                    name="isActive"
                    control={control}
                    isRequired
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

          <div className="float-end">
            <button className="btn btn-secondary btn-sm">
              {facilityTypeId ? 'Update' : 'Save'} Facility Type
            </button>

            <button
              type="button"
              onClick={() => {
                facilityTypeId
                  ? navigate('/hotel-facility-type-list')
                  : resetValues();
              }}
              className="btn btn-danger btn-sm ms-2">
              {facilityTypeId ? 'Cancel' : 'Reset'}
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};
