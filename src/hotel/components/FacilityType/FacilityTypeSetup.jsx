import React, { Fragment, useRef, useState } from 'react';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
// import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { useHotelPost, useHotelPut } from '../../api/hotelQueryClient';
import PageTitle from '../../../shared/components/Pagetitle';

export const FacilityTypeSetup = () => {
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
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(FacilityTypeSchema),
    defaultValues: { isActive: true }
  });

  const activeStatus = watch('isActive');

  // facility type create mutation
  const { mutate: facilityTypeCreateMutate } = useHotelPost(`/facilityType`, {
    onSuccess: (response) => {
      setFacilityTypeId(response?.data?.id);
      setFormValues(response?.data);
    }
  });

  // facility type update mutation
  const { mutate: facilityTypeUpdateMutate } = useHotelPut(
    `/facilityType/${facilityTypeId}`,
    {
      onSuccess: (response) => {
        setFacilityTypeId(response?.data?.id);
        setFormValues(response?.data);
      }
    }
  );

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
  // const facilityTypeUpdateHandler = (data) => {
  //   setFacilityTypeId(data?.id);
  //   setFormValues(data);
  // };

  const setFormValues = (data) => {
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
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
              <div className="row">
                <div className="col-lg-3">
                  <label className="col-form-label" htmlFor="name">
                    Facility Type Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-lg-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Facility Type Name"
                    {...register('name')}
                    id="name"
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-lg-3">
                  <label className="col-form-label" htmlFor="description">
                    Description
                    <span className="text-danger">&nbsp;</span>
                  </label>
                </div>

                <div className="col-lg-6">
                  <textarea
                    type="text"
                    className="form-control"
                    placeholder="Facility Type Description"
                    {...register('description')}
                    id="description"
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.description?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-lg-3">
                  <label className="col-form-label" htmlFor="isActive">
                    Status
                  </label>
                </div>
                <div className="col-lg-8 form-check form-switch mx-3">
                  <input
                    role="switch"
                    className="form-check-input"
                    type="checkbox"
                    {...register('isActive')}
                    id="isActive"
                  />
                  <label htmlFor="isActive" className="form-check-label">
                    {activeStatus === true ? `Active` : `Inactive`}
                  </label>
                </div>
                {errors && (
                  <p className="text-danger m-0">{errors.isActive?.message}</p>
                )}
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
                facilityTypeId ? navigate('/facility-type-list') : reset();
                reset();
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
