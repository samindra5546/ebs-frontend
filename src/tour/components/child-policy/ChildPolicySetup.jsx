import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { CreateOrBackToList } from '../common/TableActionComponent';
import { CustomSelect } from '../hook-form-components';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';

export const ChildPolicySetup = () => {
  const { state } = useLocation();
  const inputFormRef = useRef(null);
  const [childPolicyId, setChildPolicyId] = useState('');
  const [singleChildPolicy, setSingleChildPolicy] = useState({});
  const [isStatusActive, setIsStatusActive] = useState(true);
  const [cpEditorData, setCpEditorData] = useState('');

  const { data: policyTypes } = useTourQuery(
    'policyTypes',
    `/childPolicies/policyTypes`,
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.policyTypeValue,
          value: item?.policyTypeField
        }))
    }
  );

  const cpSchema = yup
    .object({
      policyTitle: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      policyDescription: yup.string().trim(),
      policyTypeField: yup.string().required('Policy type is required'),
      maxAge: yup
        .number()
        .required('Max age is required')
        .typeError('Must be a number')
        .min(1, 'Age must be greater than 0')
        .max(12, 'Max age cannot exceed 12 years'),
      feePercentage: yup
        .number()
        .typeError('Must be a number')
        .when('policyTypeField', {
          is: 'PARTIAL_FEE',
          then: () =>
            yup
              .number()
              .typeError('Must be a number')
              .required('Fee percentage is required')
              .min(1, 'Fee percentage cannot be less than 1')
              .max(100, 'Fee percentage cannot exceed 100')
        }),
      isActive: yup.boolean()
    })
    .required();

  const { mutate: cpAddMutate, isLoading: cpLoading } = useTourPost(
    '/childPolicies/create',
    {
      onSuccess: (response) => {
        setFormValues(response?.data);
        setChildPolicyId(response?.data?.id);
        setSingleChildPolicy(response?.data);
      }
    }
  );

  const { mutate: cpUpdateMutate, isLoading: cpUpdateLoading } = useTourPut(
    `childPolicies/update/${childPolicyId}`,
    {
      onSuccess: (response) => {
        setFormValues(response?.data);
        setChildPolicyId(response?.data?.id);
        setSingleChildPolicy(response?.data);
      }
    }
  );

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: state,
    mode: 'all',
    resolver: yupResolver(cpSchema)
  });

  const onSubmit = (data) => {
    if (!isFeeApplicable) {
      data.feePercentage = 0;
    }

    if (childPolicyId) {
      cpUpdateMutate({
        ...singleChildPolicy,
        ...data
      });
    } else {
      cpAddMutate(data);
    }
  };

  const cpUpdateHandler = (data) => {
    setChildPolicyId(data?.id);
    setSingleChildPolicy(data);
    setFormValues(data);
    setCpEditorData(data?.policyDescription);

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const setFormValues = (data) => {
    clearErrors();
    setValue('policyTitle', data?.policyTitle);
    setValue('policyDescription', data?.policyDescription);
    setValue('policyTypeField', data?.policyTypeField);
    setValue('maxAge', data?.maxAge);
    setValue('feePercentage', data?.feePercentage);
    setValue('isActive', data?.isActive);
    setIsStatusActive(data?.isActive);
    setFocus('policyTitle');
  };

  useEffect(() => {
    if (state) {
      cpUpdateHandler(state);
    }
  }, [state]);

  const isFeeApplicable = watch('policyTypeField');

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Child Policy"
        motherMenu="Tour Configuration"
        pageContent="Child Policy"
      />

      <CreateOrBackToList path={'/child-policy/list'} title={'Back To List'} />

      <div className="row">
        <form
          className="form-valide"
          action="#"
          method="post"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h1
                  className="card-title fw-bold fs-24"
                  style={{ color: '#362465' }}>
                  Child Policy Setup
                </h1>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <div className="row">
                    <div className="col-xl-10">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-policyTitle">
                          Child Policy Title
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Enter Child Policy Title"
                            {...register('policyTitle')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.policyTitle?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Child Policy Description
                        </label>
                        <div className="col-lg-8">
                          <MyJoditEditor
                            value={cpEditorData ?? ''}
                            control={control}
                            name="policyDescription"
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-policyTypeField">
                          Child Policy Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <CustomSelect
                            control={control}
                            name={'policyTypeField'}
                            options={policyTypes}
                            defaultValue={state?.policyTypeField}
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-maxAge">
                          Maximum Age Up To (Year)
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="1"
                            className="form-control"
                            placeholder="Enter Max Child Age"
                            {...register('maxAge')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.maxAge?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-feePercentage">
                          Fee Percentage
                          {isFeeApplicable !== 'NO_FEE' && (
                            <span className="text-danger">&nbsp;*</span>
                          )}
                        </label>
                        <div className="col-lg-6">
                          <input
                            disabled={isFeeApplicable === 'NO_FEE'}
                            type="number"
                            step="0.01"
                            className="form-control"
                            placeholder="Enter Fee Percentage"
                            {...register('feePercentage', {
                              valueAsNumber: true
                            })}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.feePercentage?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked={isStatusActive}
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              onClick={() => {
                                setIsStatusActive(!isStatusActive);
                              }}
                              {...register('isActive')}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label">
                              {isStatusActive ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-12">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-12 text-end">
                {!childPolicyId ? (
                  <button
                    type="submit"
                    className="btn btn-primary me-3"
                    disabled={cpLoading}>
                    {cpLoading ? `Saving...` : 'Save Policy'}
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-primary me-3"
                    disabled={cpUpdateLoading}>
                    {cpUpdateLoading ? 'Updating...' : 'Update'}
                  </button>
                )}
                {childPolicyId && (
                  <button
                    type="button"
                    className="btn btn-info me-3"
                    onClick={() => {
                      setFormValues(singleChildPolicy);
                    }}>
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setChildPolicyId('');
                    setCpEditorData('');
                    setSingleChildPolicy({});
                    setIsStatusActive(true);
                  }}
                  className="btn btn-danger">
                  {childPolicyId ? 'Cancel' : 'Reset'}
                </button>
              </div>
            </div>
          </div>
        </form>
        {/* )} */}
      </div>
    </Fragment>
  );
};
