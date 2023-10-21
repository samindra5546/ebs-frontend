import React, { Fragment, useRef, useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { ChildPolicyTable } from './ChildPolicyTable';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useUrlPagination from '../../../hooks/useUrlPagination';
import { useTourPost, useTourPut, useTourQuery } from '../../tour-api/tourQueryClient';

export const ChildPolicySetup = () => {
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } = useUrlPagination();
  const [childPolicyId, setChildPolicyId] = useState('');
  const [allChildPolicyType, setAllChildPolicyType] = useState([]);
  const [singleChildPolicy, setSingleChildPolicy] = useState({});
  const [showListTable, setShowListTable] = useState(true);

  const {
    data: allChildPolicy,
    isLoading: allChildPolicyLoading,
    refetch,
  } = useTourQuery(['child_policies', page, size], `/childPolicies?page=${page}&size=${size}&search=${searchParam}`, {
    onSuccess: (data) => {
      rollbackPageByRecords(data?.totalElements);
    },
  });

  const { data: { data: policyTypes = [] } = {} } = useTourQuery('policyTypes', `/childPolicies/policyTypes`, {
    cacheTime: 0,
    onSuccess: (data = []) => {
      setAllChildPolicyType(data);
    },
  });

  const typeData = allChildPolicyType?.map((item = {}) => item?.policyTypeField);

  const cpSchema = yup
    .object({
      policyTitle: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      policyDescription: yup
        .string()
        .trim()
        .max(1000, 'Policy description cannot exceed 1000 characters'),
      policyTypeField: yup
        .mixed()
        .oneOf(typeData ?? [], 'Choose a Type')
        .required('Policy type is required'),
      maxAge: yup
        .number()
        .required('Max age is required')
        .typeError('Must be a number')
        .min(1, 'Age must be greater than 0')
        .max(12, 'Max age cannot exceed 12 years'),
      feePercentage: yup
        .number()
        .required('Fee percentage is required')
        .typeError('Must be a number')
        .min(0, 'Fee percentage cannot be negative')
        .max(100, 'Fee percentage cannot exceed 100'),
      isActive: yup.boolean(),
    })
    .required();

  const { mutate: cpAddMutate, isLoading: cpLoading } = useTourPost('/childPolicies/create', {
    onSuccess: (response) => {
      refetch();
      setFormValues(response?.data);
    },
    onError: (v) => console.log(v),
  });

  const { mutate: cpUpdateMutate, isLoading: cpUpdateLoading } = useTourPut(`childPolicies/update/${childPolicyId}`, {
    onSuccess: (response) => {
      refetch();
      setFormValues(response?.data);
      setChildPolicyId('');
      setSingleChildPolicy(null);
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: 'all',
    resolver: yupResolver(cpSchema),
  });

  const onSubmit = (data) => {
    if (childPolicyId) {
      cpUpdateMutate({
        ...singleChildPolicy,
        ...data,
      });
    } else {
      cpAddMutate(data);
    }
  };

  const cpUpdateHandler = (data) => {
    setChildPolicyId(data?.id);
    setSingleChildPolicy(data);
    setFormValues(data);
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop,
    });
  };

  const setFormValues = (data) => {
    clearErrors();
    setValue('policyTitle', data.policyTitle);
    setValue('policyDescription', data.policyDescription);
    setValue('policyTypeField', data.policyTypeField);
    setValue('maxAge', data.maxAge);
    setValue('feePercentage', data.feePercentage);
    setValue('isActive', data.isActive);
    setFocus('policyTitle');
  };

  const cpListTableHideHandler = () => {
    setShowListTable(false);
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle activeMenu="Child Policy" motherMenu="Tour Configuration" pageContent="Child Policy" />

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ backgroundColor: '#362465', color: '#ffffff', marginRight: '5px' }}
          className="btn mb-4"
          onClick={() => {
            setShowListTable(!showListTable);
          }}
        >
          {showListTable ? 'Add New Child Policy' : 'Back to List'}
        </button>
      </div>

      <div className="row">
        {showListTable ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h1 className="card-title fw-bold fs-24" style={{color: '#362465'}}>Child Policy List</h1>
              </div>
              <div className="card-body">
                <ChildPolicyTable
                  allChildPolicy={allChildPolicy}
                  allChildPolicyLoading={allChildPolicyLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  cpUpdateHandler={cpUpdateHandler}
                  refetch={refetch}
                  reset={reset}
                  setChildPolicyId={setChildPolicyId}
                  cpListTableHideHandler={cpListTableHideHandler}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h1 className="card-title fw-bold fs-24" style={{color: '#362465'}}>Child Policy Setup</h1>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form className="form-valide" action="#" method="post" onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      <div className="col-xl-10">
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-policyTitle">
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
                            {errors && <p className="text-danger m-0">{errors.policyTitle?.message}</p>}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-policyDescription">
                            Child Policy Description
                          </label>
                          <div className="col-lg-6">
                            <textarea
                              type="text"
                              className="form-txtarea form-control"
                              rows="4"
                              placeholder="Enter Child Policy Description"
                              {...register('policyDescription')}
                            ></textarea>
                            {errors && <p className="text-danger m-0">{errors.policyDescription?.message}</p>}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-policyTypeField">
                            Child Policy Type
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-6">
                            <select
                              className="form-select"
                              defaultValue={''}
                              {...register('policyTypeField')}
                            >
                              <option value={''} hidden>
                                Please select Type
                              </option>
                              {allChildPolicyType.map((item) => (
                                <option key={item.policyTypeField} value={item.policyTypeField}>
                                  {item.policyTypeValue}
                                </option>
                              ))}
                            </select>
                            {errors && <p className="text-danger m-0">{errors.policyTypeField?.message}</p>}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-maxAge">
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
                            {errors && <p className="text-danger m-0">{errors.maxAge?.message}</p>}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label className="col-lg-4 col-form-label" htmlFor="val-feePercentage">
                            Fee Percentage
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="number"
                              step="0.01"
                              className="form-control"
                              placeholder="Enter Fee Percentage"
                              {...register('feePercentage')}
                            />
                            {errors && <p className="text-danger m-0">{errors.feePercentage?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row align-items-center">
                          <label className="col-lg-4 col-form-label" htmlFor="val-isActive">
                            Status
                          </label>
                          <div className="col-lg-6">
                            <div className="form-check form-switch">
                              <input
                                defaultChecked={childPolicyId ? false : true}
                                className="form-check-input"
                                role="switch"
                                type="checkbox"
                                {...register('isActive')}
                              />
                              <label htmlFor="isActive" className="form-check-label">
                                Active
                              </label>
                            </div>
                            {errors && <p className="text-danger m-0">{errors.isActive?.message}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row gap-2">
                          <div className="col-lg-8 ms-auto d-flex gap-1">
                            {!childPolicyId ? (
                              <button type="submit" className="btn btn-primary" disabled={cpLoading}>
                                {cpLoading ? `Saving...` : 'Save'}
                              </button>
                            ) : (
                              <button type="submit" className="btn btn-primary" disabled={cpUpdateLoading}>
                                {cpUpdateLoading ? 'Updating...' : 'Update'}
                              </button>
                            )}
                            {childPolicyId && (
                              <button
                                type="button"
                                className="btn btn-info"
                                onClick={() => {
                                  setFormValues(singleChildPolicy);
                                }}
                              >
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset();
                                setChildPolicyId('');
                              }}
                              className="btn btn-danger"
                            >
                              {childPolicyId ? 'Cancel' : 'Reset'}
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
        )}
      </div>
    </Fragment>
  );
};
