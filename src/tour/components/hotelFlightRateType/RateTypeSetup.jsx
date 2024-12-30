import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { CustomCheck, CustomInput } from '../../../shared/hook-form-components';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import useHookForm from '../../../shared/hooks/useHookForm';

const RateTypeSetup = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [rateTypeId, setRateTypeId] = useState('');
  const [currentValue, setCurrentValue] = useState(
    state
      ? state
      : {
          code: '',
          title: '',
          isActive: true
        }
  );

  const inputFormRef = useRef(null);

  const rateTypeSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required('Rate Type code is required')
        .max(100, "Rate type code shouldn't be larger than 100 characters"),
      title: yup
        .string()
        .trim()
        .nullable()
        .max(200, "title shouldn't be larger than 200 characters")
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
    schema: rateTypeSchema,
    defaultValues: currentValue
  });

  // visa type create mutation
  const { mutate: createMutate, isLoading: rateTypeLoading } = usePostMutation(
    `/propertyRateType`,
    {
      onSuccess: (response) => {
        setRateTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
        setCurrentValue(response?.data?.data);
      }
    }
  );

  // visa type update mutation
  const { mutate: visaTypeUpdateMutate, isLoading: rateTypeUpdateLoading } =
    usePutMutation(`/propertyRateType`, {
      onSuccess: (response) => {
        setRateTypeId(response?.data?.data?.id);
        setFormValues(response?.data?.data);
        setCurrentValue(response?.data?.data);
      }
    });

  const handleFormSubmit = (data) => {
    if (rateTypeId) {
      visaTypeUpdateMutate({
        id: rateTypeId,
        ...data
      });
    } else {
      createMutate(data);
    }
  };

  useEffect(() => {
    if (state) {
      rateTypeUpdateHandler(state);
    }
  }, [state]);

  // visa type update handler
  const rateTypeUpdateHandler = (data) => {
    setRateTypeId(data?.id);
    setFormValues(data);
  };

  const setFormValues = (data) => {
    setValue('code', data?.code);
    setValue('title', data?.title);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Rate Type List / Rate Type Setup'}
        motherMenu="Hotel & Flight Configurations"
        pageContent={'Rate'}
      />
      <div className="d-flex justify-content-end mb-4">
        <CreateOrBackToList path={'/hf-rate-type'} type={'list'} />
      </div>

      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <AppCardHeader
              title={`${rateTypeId ? 'Update' : 'Create'} Rate Type`}
            />

            <div className="card-body">
              <div className="row">
                <div className="col-md-12">
                  <CustomInput
                    control={control}
                    isRequired
                    name="code"
                    label="Rate Type Code"
                    placeholder="Enter Rate Type Code"
                  />
                </div>
                {/* <div className="col-md-3">
                  <label className="col-form-label" htmlFor="name">
                    Rate Type Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-9">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Rate Type Code"
                    {...register('code')}
                    id="code"
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.code?.message}</p>
                  )}
                </div> */}
              </div>

              <div className="row mt-3">
                <div className="col-md-12">
                  <CustomInput
                    control={control}
                    name="title"
                    label="Title"
                    placeholder="Enter Title"
                  />
                </div>
                {/* <div className="col-md-4">
                  <label className="col-form-label" htmlFor="description">
                    Title
                    <span className="text-danger">&nbsp;</span>
                  </label>
                </div>

                <div className="col-md-8">
                  <textarea
                    type="text"
                    className="form-control"
                    placeholder="Rate Type Title"
                    {...register('description')}
                    id="description"
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.title?.message}</p>
                  )}
                </div> */}
              </div>
              <div className="row mt-3">
                <div className="col-lg-12 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Active"
                    name="isActive"
                    control={control}
                    options={[
                      { label: 'True', value: true },
                      { label: 'False', value: false }
                    ]}
                    isSwitchSingleItem
                    inlineLabel
                    isRequired
                  />
                </div>
              </div>
            </div>
          </div>

          <CustomSubmit
            isUpdateMood={rateTypeId}
            isLoading={rateTypeLoading || rateTypeUpdateLoading}
            onUpdate={() => navigate('/hf-rate-type')}
            onReset={() => reset(currentValue)}
          />
        </form>
      </div>
    </Fragment>
  );
};

export default RateTypeSetup;
