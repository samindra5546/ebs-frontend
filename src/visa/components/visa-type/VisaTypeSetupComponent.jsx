import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { CustomConfirmationCheck } from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

export const VisaTypeSetupComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [visaTypeId, setVisaTypeId] = useState('');
  const [currentValue, setCurrentValue] = useState(
    state
      ? state
      : {
          name: '',
          description: '',
          isActive: true
        }
  );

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
    control,
    reset,
    formState: { errors }
  } = useHookForm({
    schema: visaTypeSchema,
    defaultValues: currentValue
  });

  // visa type create mutation
  const { mutate: visaTypeCreateMutate, isLoading: visaTypeLoading } =
    usePostMutation(`/visaTypes`, {
      onSuccess: (response) => {
        setVisaTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
        setCurrentValue(response?.data?.data);
      }
    });

  // visa type update mutation
  const { mutate: visaTypeUpdateMutate, isLoading: visaTypeUpdateLoading } =
    usePutMutation(`/visaTypes`, {
      onSuccess: (response) => {
        setVisaTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
        setCurrentValue(response?.data?.data);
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
      <PageTitle
        activeMenu={'Visa Type List / Visa Type Setup'}
        motherMenu="Visa Service Configurations"
        pageContent={'Visa'}
      />
      <div className="d-flex justify-content-end mb-4">
        <CreateOrBackToList path={'/visa-type-list'} type={'list'} />
      </div>

      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <AppCardHeader
              title={`${visaTypeId ? 'Update' : 'Create'} Visa Type`}
            />

            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="name">
                    Visa Type Name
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
                <div className="col-md-8 ">
                  <CustomConfirmationCheck
                    name="isActive"
                    type="switch"
                    control={control}
                    hideLabel={true}
                    isSwitchSingleItem={true}
                    defaultValue={true}
                    options={[
                      { label: 'Active', value: true },
                      { label: 'Inactive', value: false }
                    ]}
                    fieldName="visa type"
                  />
                </div>
                {errors && (
                  <p className="text-danger m-0">{errors.isActive?.message}</p>
                )}
              </div>
            </div>
          </div>

          <CustomSubmit
            isUpdateMood={visaTypeId}
            isLoading={visaTypeLoading || visaTypeUpdateLoading}
            onUpdate={() => navigate('/visa-type-list')}
            onReset={() => reset(currentValue)}
          />
        </form>
      </div>
    </Fragment>
  );
};
