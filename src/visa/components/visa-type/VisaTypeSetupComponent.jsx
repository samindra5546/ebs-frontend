import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
// import MyJoditEditor from '../../../tour/components/hook-form-components/MyJoditEditor';
import {
  useTourPost,
  useTourPut
} from '../../../tour/tour-api/tourQueryClient';
import { useLocation } from 'react-router-dom';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { useVisaPost, useVisaPut } from '../../visa-api/visaQueryClient';

export const VisaTypeSetupComponent = () => {
  const { state } = useLocation();
  const [visaTypeId, setVisaTypeId] = useState('');
  const inputFormRef = useRef(null);

  const visaTypeSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Visa Type Name is required')
        .max(20, "Visa Type Name shouldn't be larger than 20 characters"),
      description: yup
        .string()
        .trim()
        .nullable()
        .max(255, 'Description should be less than 255 characters')
    })
    .required();

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaTypeSchema),
    defaultValues: { isActive: true }
  });

  const activeStatus = watch('isActive');

  // visa type create mutation
  const { mutate: visaTypeCreateMutate, isLoading: visaTypeLoading } =
    useVisaPost(`/visaTypes`, {
      onSuccess: (response) => {
        setVisaTypeId(response?.data?.id);
        setFormValues(response?.data);
      }
    });

  // visa type update mutation
  const { mutate: visaTypeUpdateMutate, isLoading: visaTypeUpdateLoading } =
    useVisaPut(`/visaTypes/${visaTypeId}`, {
      onSuccess: (response) => {
        setVisaTypeId(response?.data?.id);
        setFormValues(response?.data);
      }
    });

  const handleFormSubmit = (data) => {
    if (visaTypeId) {
      visaTypeUpdateMutate({
        id: visaTypeId,
        ...data
      });
    } else {
      visaTypeCreateMutate(data);
    }
  };

  useEffect(() => {
    if (state) {
      visaTypeUpdateHandler(state);
    }
  }, [state]);

  // visa type update handler
  const visaTypeUpdateHandler = (data) => {
    setVisaTypeId(data?.id);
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

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Visa Type List / Visa Type Setup'}
        motherMenu="Visa Service Configurations"
        pageContent={'Package'}
      />
      <div className="d-flex justify-content-between mb-4">
        <h2>Visa Type Setup</h2>
        <CreateOrBackToList
          path={'/visa/visa-type/list'}
          title={'Back To List'}
        />
      </div>

      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-12">
                  <label className="form-label fw-bold">
                    Visa Category Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Visa Type Name"
                    {...register('name')}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-md-12">
                  <label className="form-label fw-bold">
                    Description
                    <span className="text-danger">&nbsp;</span>
                  </label>
                  {/* <div className="">
                    <MyJoditEditor
                      //   value={formData?.description ?? ''}
                      control={control}
                      name="description"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.description?.message}
                      </p>
                    )}
                  </div> */}
                  <textarea
                    type="text"
                    className="form-control"
                    placeholder="Visa Type Description"
                    {...register('description')}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.description?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-md-4">
                  <label className="form-label fw-bold">Status</label>
                  <div className="form-check form-switch">
                    <input
                      role="switch"
                      className="form-check-input"
                      type="checkbox"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label">
                      {activeStatus === true ? `Active` : `Inactive`}
                    </label>
                  </div>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.isActive?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <button className="btn btn-secondary float-end">
              Save Visa Type
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};
