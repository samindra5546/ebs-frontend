import React, {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { ChildPolicyTable } from './ChildPolicyTable';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useUrlPagination from '../../../hooks/useUrlPagination';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';
import { useLocation, useNavigate } from 'react-router-dom';

export const ChildPolicySetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [childPolicyId, setChildPolicyId] = useState('');
  const [allChildPolicyType, setAllChildPolicyType] = useState([]);
  const [singleChildPolicy, setSingleChildPolicy] = useState({});
  const [showListTable, setShowListTable] = useState(true);
  const [isStatusActive, setIsStatusActive] = useState(true);
  const [isFeeApplicable, setIsFeeApplicable] = useState(true);
  const [cpEditorData, setCpEditorData] = useState('');

  const {
    data: allChildPolicy,
    isLoading: allChildPolicyLoading,
    refetch
  } = useTourQuery(
    ['child_policies', page, size],
    `/childPolicies?page=${page}&size=${size}&search=${searchParam}`,
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  const { data: { data: policyTypes = [] } = {} } = useTourQuery(
    'policyTypes',
    `/childPolicies/policyTypes`,
    {
      cacheTime: 0,
      onSuccess: (data = []) => {
        setAllChildPolicyType(data);
      }
    }
  );

  const typeData = allChildPolicyType?.map(
    (item = {}) => item?.policyTypeField
  );

  const cpSchema = yup
    .object({
      policyTitle: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      policyDescription: yup.string().trim(),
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
        refetch();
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
        refetch();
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
    formState: { errors }
  } = useForm({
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
    // setIsFeeApplicable(data?.policyTypeField === 'PARTIAL_FEE');
    // setIsFeeApplicable(true);
    if (data?.policyTypeField === 'PARTIAL_FEE') {
      console.log('---------PARTIAL_FEE');
      setIsFeeApplicable(true);
    } else {
      console.log('----------No freeeeeeeeee');
      setIsFeeApplicable(false);
      setValue('feePercentage', 0);
      clearErrors('feePercentage');
    }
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

  const cpListTableHideHandler = () => {
    setShowListTable(false);
  };

  useEffect(() => {
    if (state) {
      console.log('🚀 state:', state);
      cpUpdateHandler(state);
    }
  }, [state]);

  console.log('singleChildPolicy', singleChildPolicy);

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Child Policy"
        motherMenu="Tour Configuration"
        pageContent="Child Policy"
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
            reset();
            setChildPolicyId('');
            setSingleChildPolicy({});
            setIsStatusActive(true);
            setCpEditorData('');
            setShowListTable(!showListTable);
          }}>
          {showListTable ? 'Create' : 'Back to List'}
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
            navigate('/child-policy/list');
            refetch();
          }}>
          {'Back To List '}
        </button>
      </div>

      <div className="row">
        {/* {showListTable ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h1
                  className="card-title fw-bold fs-24"
                  style={{ color: '#362465' }}>
                  Child Policy List
                </h1>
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
                  setIsFeeApplicable={setIsFeeApplicable}
                  setCpEditorData={setCpEditorData}
                />
              </div>
            </div>
          </div>
        ) : ( */}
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
                          <select
                            className="form-select"
                            defaultValue={''}
                            {...register('policyTypeField', {
                              onChange: (e) => {
                                if (e.target.value === 'NO_FEE') {
                                  setIsFeeApplicable(false);
                                  setValue('feePercentage', 0);
                                  clearErrors('feePercentage');
                                } else {
                                  setIsFeeApplicable(true);
                                }
                              }
                            })}>
                            <option value={''} hidden>
                              --Select--
                            </option>
                            {allChildPolicyType.map((item) => (
                              <option
                                key={item.policyTypeField}
                                value={item.policyTypeField}>
                                {item.policyTypeValue}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.policyTypeField?.message}
                            </p>
                          )}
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
                          {isFeeApplicable && (
                            <span className="text-danger">&nbsp;*</span>
                          )}
                        </label>
                        <div className="col-lg-6">
                          <input
                            disabled={!isFeeApplicable}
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
                    setIsFeeApplicable(true);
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
