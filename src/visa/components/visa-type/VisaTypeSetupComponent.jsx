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
import { useLocation, useNavigate } from 'react-router-dom';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { useVisaPost, useVisaPut } from '../../visa-api/visaQueryClient';

export const VisaTypeSetupComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [visaTypeId, setVisaTypeId] = useState('');
  const inputFormRef = useRef(null);

  const visaTypeSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Visa type name is required')
        .max(100, "Visa type name shouldn't be larger than 100 characters"),
      description: yup
        .string()
        .trim()
        .nullable()
        .max(200, "Description shouldn't be larger than 200 characters")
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
        pageContent={'Visa'}
      />
      <div className="d-flex justify-content-between mb-4">
        <h2>Visa Type Setup</h2>
        <CreateOrBackToList path={'/visa-type/list'} title={'Back To List'} />
      </div>

      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="name">
                    Visa Category Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-9">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Visa Type Name"
                    {...register('name')}
                    id="name"
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="description">
                    Description
                    <span className="text-danger">&nbsp;</span>
                  </label>
                </div>

                <div className="col-md-9">
                  <textarea
                    type="text"
                    className="form-control"
                    placeholder="Visa Type Description"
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
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="isActive">
                    Status
                  </label>
                </div>
                <div className="col-md-8 form-check form-switch mx-3">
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
              {visaTypeId ? 'Update' : 'Save'} Visa Type
            </button>

            <button
              type="button"
              onClick={() => {
                visaTypeId ? navigate('/visa-type/list') : reset();
              }}
              className="btn btn-danger btn-sm ms-2">
              {visaTypeId ? 'Cancel' : 'Reset'}
            </button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};
