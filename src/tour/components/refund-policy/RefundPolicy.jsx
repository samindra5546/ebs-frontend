import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import { useTourPost, useTourPut } from '../../tour-api/tourQueryClient';
import { CreateOrBackToList } from '../common/CustomTourTableActions';
import TourPageTitle from '../common/TourPageTitle';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';
import { PolicyTypeTable } from './PolicyTypeTable';

export const RefundPolicy = () => {
  const { state } = useLocation();
  const [refundPolicy, setRefundPolicy] = useState({});
  const [refundPolicyId, setRefundPolicyId] = useState(null);
  const inputFormRef = useRef(null);
  const [activeStatus, setActiveStatus] = useState(true);
  const navigate = useNavigate();

  const initialFormData = {
    name: '',
    description: '',
    status: true,
    policyMethods: [
      {
        policyTypeId: 0,
        percentage: 0,
        priorDays: 0,
        adjustmentDays: 0
      }
    ]
  };

  //refund policy create schema
  const refundPolicy_schema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .min(1, 'Name cannot be empty.')
      .max(255, 'Name cannot exceed 500 characters')
      .required('Policy Name is required'),
    description: yup.string().trim(),
    status: yup.boolean(),
    policyMethods: yup
      .array()
      .of(
        yup.object().shape({
          policyDetailsId: yup.number(),
          policyTypeId: yup
            .number()
            .min(1, 'Please select a policy type.')
            .max(3)
            .typeError('Please select a policy Type')
            .required('Policy Type is required')
            .nullable(),
          percentage: yup
            .number()
            .min(0, 'percentage must be greater than or equal to 0')
            .max(100, 'Max Percentage is 100')
            .typeError('Please enter a numeric value.')
            .required('Percentage is Required')
            .nullable()
            .test(
              'custom-validation',
              'Invalid combination of Policy Type and Percentage',
              (value, scheme) => {
                const policyTypeId = scheme.parent.policyTypeId;
                const customMessages = {
                  1: 'Invalid value',
                  3: 'Invalid value',
                  2: `Percentage cannot be ${value}`
                };
                if (policyTypeId === 1 && value !== 100) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                } else if (policyTypeId === 3 && value !== 0) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                } else if (
                  policyTypeId === 2 &&
                  (value === 0 || value === 100)
                ) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                }
                return true;
              }
            ),
          priorDays: yup
            .number()
            .min(0, 'Minimum number of days should be at least 0')
            .max(365, 'Max Value 365')
            .test(
              'is-positive-integer',
              'Must be a positive integer',
              (value, scheme) => {
                const policyTypeId = scheme.parent.policyTypeId;
                const customMessages = {
                  1: 'Should be greater than 0',
                  2: `Should be greater than 0`
                };
                if (
                  (policyTypeId === 1 || policyTypeId === 2) &&
                  !(value > 0)
                ) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                }
                return Number.isInteger(value) && value >= 0;
              }
            )
            .typeError('Please enter a numeric value.')
            .required('Prior days is Required')
            .nullable(),
          adjustmentDays: yup
            .number()
            .min(0, 'Minimum number of adjustment days should be at least 0')
            .max(365, 'Max Value 365')
            .test(
              'is-positive-integer',
              'Must be a positive integer',
              (value, scheme) => {
                const policyTypeId = scheme.parent.policyTypeId;
                const customMessages = {
                  1: 'Should be greater than 0',
                  2: `Should be greater than 0`
                };
                if (
                  (policyTypeId === 1 || policyTypeId === 2) &&
                  !(value > 0)
                ) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                }
                return Number.isInteger(value) && value >= 0;
              }
            )
            .typeError('Please enter a numeric value.')
            .required('Adjustment days is Required')
            .nullable()
        })
      )
      .required('One or more Policy Type is required')
  });

  const setFormValues = (data) => {
    setFocus('name');
    setValue('id', data?.id);
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('status', data?.status);
    setActiveStatus(data?.status);
    setValue('policyMethods', data?.policyMethods);
  };
  // refund policy create mutation
  const { mutate: refundPolicyCreate, isLoading: createLoading } = useTourPost(
    '/refundPolicies',
    {
      onSuccess: ({ data }) => {
        clearErrors();
        setFormValues(data?.data);
        setRefundPolicy(data?.data);
        setRefundPolicyId(data?.data?.id);
      }
    }
  );

  // refund policy update mutation
  const { mutate: refundPolicyUpdateMutate, isLoading: updateLoading } =
    useTourPut('/refundPolicies', {
      onSuccess: ({ data }) => {
        clearErrors();
        setFormValues(data?.data);
        setRefundPolicyId(data?.data?.id);
        setRefundPolicy(data?.data);
      }
    });

  // refund policy submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(refundPolicy_schema),
    defaultValues: initialFormData
  });

  const onSubmit = (data) => {
    clearErrors();
    if (!refundPolicyId) {
      if (data.policyMethods.length > 0) {
        refundPolicyCreate(data);
      } else {
        Swal.fire(
          'Cannot Update',
          `At least one policy Method is required.`,
          'error'
        );
      }
    } else {
      if (data.policyMethods.length > 0) {
        refundPolicyUpdateMutate(data);
      } else {
        Swal.fire(
          'Cannot Update',
          `At least one policy Method is required.`,
          'error'
        );
      }
    }
  };

  // refund policy update handler
  const refundPolicyUpdateHandler = (data) => {
    setFormValues(data);
    setRefundPolicyId(data.id);
    setRefundPolicy(data);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  useEffect(() => {
    if (state) {
      refundPolicyUpdateHandler(state);
    }
  }, [state]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <TourPageTitle
        activeMenu="Refund Policy"
        motherMenu="Tour Configuration"
        pageContent="Refund Policy"
      />

      <div className="d-flex justify-content-between align-items-center p-1">
        <h2>Refund Policy Setup</h2>

        <CreateOrBackToList
          path={'/refund-policy-list'}
          title={'Back To List'}
        />
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h1
                className="card-title fw-bold fs-24"
                style={{ color: '#362465' }}>
                {refundPolicyId ? 'Update' : 'Create'} Refund Policy
              </h1>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-12">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-policy-name">
                          Refund Policy Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-policy-name"
                            name="val-policy-name"
                            placeholder="Enter policy name"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="description">
                          Description
                        </label>
                        <div className="col-lg-6">
                          <MyJoditEditor
                            id="description"
                            control={control}
                            name="description"
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="status">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked={activeStatus}
                              id="status"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('status')}
                              onClick={() => {
                                setActiveStatus(!activeStatus);
                              }}
                            />
                            <label
                              htmlFor="status"
                              className="form-check-label">
                              {activeStatus ? 'Active' : 'Inactive'}
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.status?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <PolicyTypeTable
                          control={control}
                          errors={errors}
                          setValue={setValue}
                          cleanErrors={clearErrors}
                        />
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!refundPolicyId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={createLoading}>
                              {createLoading ? `Saving` : `Save`}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateLoading}>
                              {updateLoading ? 'Updating' : 'Update'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              clearErrors();
                              if (refundPolicyId) {
                                setFormValues(refundPolicy);
                              } else {
                                setFormValues(initialFormData);
                              }
                            }}
                            className="btn btn-info">
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              clearErrors();
                              setRefundPolicy({});
                              setRefundPolicyId(null);
                              setFormValues(initialFormData);
                              reset();
                              navigate('/refund-policy-list');
                            }}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

