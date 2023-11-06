import React, {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useUrlPagination from '../../../hooks/useUrlPagination';
import { PolicyTypeTable } from './PolicyTypeTable';

import { RefundPolicyTable } from './RefundPolicyTable';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';
import { useLocation, useNavigate } from 'react-router-dom';

export const RefundPolicy = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [refundPolicy, setRefundPolicy] = useState({});
  const [refundPolicyId, setRefundPolicyId] = useState(null);
  const inputFormRef = useRef(null);
  const [showTable, setShowTable] = useState(true);
  const [statusLabel, setStatusLabel] = useState('Active');

  useEffect(() => {
    if (Object.keys(refundPolicy).length > 0) {
      if (refundPolicy.status) {
        setStatusLabel('Active');
      } else {
        setStatusLabel('Inactive');
      }
    } else {
      setStatusLabel('Active');
    }
  }, [refundPolicy]);
  const initialFormData = {
    name: '',
    description: '',
    status: true,
    policyMethods: [
      {
        policyDetailsId: 0,
        policyTypeId: 0,
        percentage: 0,
        priorDays: 0,
        adjustmentDays: 0
      }
    ]
  };

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const {
    data: allRefundPolicies,
    isLoading: allRefundPoliciesLoading,
    refetch: refetch
  } = useTourQuery(
    ['refund-policy', page, size],
    `/refundPolicies?page=${page}&size=${size}&search=${searchParam}`,

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //refund policy create schema
  const refundPolicy_schema = yup.object().shape({
    name: yup.string().trim().required('Policy Name is required'),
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
                  1: 'Percentage should be 100 when refund policy is full refund',
                  3: 'Percentage should be 0 when refund policy is no refund',
                  2: `Percentage cannot be ${value} when refund policy is partial`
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
            .min(
              0,
              'Minimum number of days for prior notice should be at least 0'
            )
            .max(365, 'Max Value 365')
            .test(
              'is-positive-integer',
              'Prior Days must be a positive integer',
              (value, scheme) => {
                const policyTypeId = scheme.parent.policyTypeId;
                const customMessages = {
                  1: 'Prior Days should be greater than 0 when refund type is full',
                  2: `Prior Days should be greater than 0 when refund type is partial`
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
              'Adjustment Days must be a positive integer',
              (value, scheme) => {
                const policyTypeId = scheme.parent.policyTypeId;
                const customMessages = {
                  1: 'Adj. Days should be greater than 0 when refund type is full',
                  2: `Adj. Days should be greater than 0 when refund type is partial`
                };
                if (
                  (policyTypeId === 1 || policyTypeId === 2) &&
                  !(value > 0)
                ) {
                  return scheme.createError({
                    message: customMessages[policyTypeId]
                  });
                }
                if (policyTypeId === 3 && value !== 0) {
                  return scheme.createError({
                    message:
                      'Adj. days should be 0 when policy type is no refund'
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
    setValue('policyMethods', data?.policyMethods);
  };
  // refund policy create mutation
  const { mutate: refundPolicyCreate, isLoading: createLoading } = useTourPost(
    '/refundPolicies',
    {
      onSuccess: ({ data }) => {
        refetch();
        clearErrors();
        setFormValues(data?.data);
        setRefundPolicyId(data?.data?.id);
      }
    }
  );

  // refund policy update mutation
  const { mutate: refundPolicyUpdateMutate, isLoading: updateLoading } =
    useTourPut('/refundPolicies', {
      onSuccess: ({ data }) => {
        refetch();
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
      }
    } else {
      refundPolicyUpdateMutate(data);
    }
  };

  const showTableHandler = () => {
    setShowTable(false);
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

  useLayoutEffect(() => {
    if (state) {
      console.log('🚀 state:', state);
      refundPolicyUpdateHandler(state);
    }
  }, [state]);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Refund Policy"
        motherMenu="Tour Configuration"
        pageContent="Refund Policy"
      />
      {/* <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{
            backgroundColor: '#362465',
            color: '#ffffff',
            marginRight: '5px'
          }}
          className="btn mb-4"
          onClick={() => {
            clearErrors();
            setShowTable(!showTable);
            setStatusLabel('Active');
            setFormValues(initialFormData);
            setRefundPolicy({});
            setRefundPolicyId(null);
          }}>
          {showTable ? 'Add Refund Policy' : 'Refund Policy List'}
        </button>
      </div> */}

      <div className="d-flex justify-content-end mt-2 mb-3">
        <button
          type="button"
          style={{
            backgroundColor: '#362465',
            color: '#ffffff',
            marginRight: '5px'
          }}
          className="btn mb-3"
          onClick={() => {
            navigate('/refund-policy/list');
            refetch();
          }}>
          {'Back To List '}
        </button>
      </div>

      <div className="row">
        {/* {showTable ? (
					<div className="col-lg-12">
						<div className="card">
							<div className="card-header d-flex justify-content-between gap-2">
								<h1
									className="card-title fw-bold fs-24"
									style={{ color: '#362465' }}>
									Refund Policy List
								</h1>
							</div>
							<div className="card-body">
								<RefundPolicyTable
									allRefundPolicies={allRefundPolicies}
									refundPoliciesLoading={allRefundPoliciesLoading}
									page={page}
									setPage={setPage}
									size={size}
									setSize={setSize}
									refundPolicyUpdateHandler={refundPolicyUpdateHandler}
									reset={reset}
									refetch={refetch}
									showTableHandler={showTableHandler}
								/>
							</div>
						</div>
					</div>
				) : ( */}
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h1
                className="card-title fw-bold fs-24"
                style={{ color: '#362465' }}>
                {refundPolicyId ? 'Update' : 'Add'} Refund Policy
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
                          htmlFor="val-description">
                          Description
                        </label>
                        <div className="col-lg-6">
                          <MyJoditEditor control={control} name="description" />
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
                          htmlFor="val-status">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked={
                                !refundPolicyId ||
                                (refundPolicy && refundPolicy.status)
                              }
                              id="status"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('status')}
                              onClick={() => {
                                if (event.target.checked) {
                                  setStatusLabel('Active');
                                } else {
                                  setStatusLabel('Inactive');
                                }
                              }}
                            />
                            <label
                              htmlFor="status"
                              className="form-check-label">
                              {statusLabel}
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
                              setShowTable(true);
                              setRefundPolicy({});
                              setRefundPolicyId(null);
                              setFormValues(initialFormData);
                              reset();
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
        {/* )} */}
      </div>
    </Fragment>
  );
};
