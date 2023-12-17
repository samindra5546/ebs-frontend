import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { CreateOrBackToList } from '../common/CustomTourTableActions';
import FormLabel from '../common/FormLabel';
import TourPageTitle from '../common/TourPageTitle';
import CustomInput from '../hook-form-components/CustomInput';
import CustomSelect from '../hook-form-components/CustomSelect';
import MyJoditEditor from '../hook-form-components/MyJoditEditor';

export const ChildPolicySetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const inputFormRef = useRef(null);
  const [childPolicyId, setChildPolicyId] = useState('');
  const [singleChildPolicy, setSingleChildPolicy] = useState({});
  const [isStatusActive, setIsStatusActive] = useState(true);
  const [cpEditorData, setCpEditorData] = useState('');
  const [isFeeApplicable, setIsFeeApplicable] = useState(true);
  const primaryColor = '#362465';
  const secondaryColor = '#9568FF';
  const warningColor = '#EE7070';
  const whiteColor = '#FFFFFF';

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
              .max(99, 'Fee percentage cannot exceed 99')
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

  const handlePolicyTypeChange = (e, handler) => {
    clearErrors('feePercentage');
    const selectedType = e.target.value;
    if (selectedType === 'NO_FEE') {
      setIsFeeApplicable(false);
      setValue('feePercentage', 0);
    } else {
      setIsFeeApplicable(true);
    }
    handler(selectedType);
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

  const handleButtonHover = (e, bgColor, color) => {
    e.target.style.color = color;
    e.target.style.backgroundColor = bgColor;
    e.target.style.borderColor = color;
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <TourPageTitle
        activeMenu="Child Policy Setup"
        motherMenu="Child Policy / Child Policy List"
        pageContent="Child Policy"
      />

      <div className="d-flex justify-content-between align-items-center p-1">
        <h2>Child Policy Setup</h2>
        <CreateOrBackToList
          path={'/child-policy-list'}
          title={'Back To List'}
        />{' '}
      </div>

      <div className="row">
        <form
          className="form-valide"
          action="#"
          method="post"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="col-lg-12">
            <div className="card">
              {/* <div className="card-header">
                <h1
                  className="card-title fw-bold fs-24"
                  style={{ color: '#362465' }}>
                  Child Policy Setup
                </h1>
              </div> */}
              <div className="card-body">
                <div className="form-validation">
                  <div className="row">
                    <div className="col-xl-10">
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel required title="Child Policy Title" />
                        </div>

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
                        <div className="col-lg-4">
                          <FormLabel title="Child Policy Description" />
                        </div>

                        <div className="col-lg-8">
                          <MyJoditEditor
                            value={cpEditorData ?? ''}
                            control={control}
                            name="policyDescription"
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-2">
                          <FormLabel required title="Child Policy Type" />
                        </div>
                        <div className="col-lg-6">
                          <CustomSelect
                            control={control}
                            name={'policyTypeField'}
                            options={policyTypes}
                            defaultValue={state?.policyTypeField}
                            handleChange={handlePolicyTypeChange}
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-2">
                          <FormLabel required title="Maximum Age (Year)" />
                        </div>
                        <div className="col-lg-6">
                          <CustomInput
                            control={control}
                            name="maxAge"
                            placeholder="Enter Max Child Age"
                            type="number"
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-2 ">
                          <FormLabel required title=" Fee Percentage" />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            control={control}
                            name="feePercentage"
                            placeholder="Enter Fee Percentage"
                            type="number"
                            conditions={{
                              disabled:
                                !isFeeApplicable ||
                                watch('policyTypeField') === 'NO_FEE'
                            }}
                          />
                        </div>
                      </div>

                      <div className="form-group mb-3 row align-items-center">
                        <div className="col-lg-4 ">
                          <FormLabel title="Status" />
                        </div>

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
          <div className="col-lg-12 mt-3 mb-4">
            <div className="form-group row gap-2">
              <div className="col-lg-12 text-end">\
                {!childPolicyId && (
                  <button
                    type='submit'
                    className='btn btn-lg me-3'
                    style={{ backgroundColor: primaryColor, color: whiteColor }}
                    disabled={cpLoading}
                    onMouseEnter={(e) => handleButtonHover(e, whiteColor, primaryColor)}
                    onMouseLeave={(e) => handleButtonHover(e, primaryColor, whiteColor)}>
                    {cpLoading ? `Saving...` : 'Save Policy'}
                  </button>
                )}
                {childPolicyId && (
                  <button
                    type='submit'
                    className='btn btn-lg me-3'
                    style={{ backgroundColor: primaryColor, color: whiteColor }}
                    disabled={cpUpdateLoading}
                    onMouseEnter={(e) => handleButtonHover(e, whiteColor, primaryColor)}
                    onMouseLeave={(e) => handleButtonHover(e, primaryColor, whiteColor)}>
                    {cpUpdateLoading ? 'Updating...' : 'Update Policy'}
                  </button>
                )}
                {childPolicyId && (
                  <button
                    type="button"
                    className="btn btn-lg me-3"
                    onClick={() => {
                      setFormValues(singleChildPolicy);
                    }}
                    style={{ backgroundColor: secondaryColor, color: whiteColor }}
                    onMouseEnter={(e) => handleButtonHover(e, whiteColor, secondaryColor)}
                    onMouseLeave={(e) => handleButtonHover(e, secondaryColor, whiteColor)}>
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    childPolicyId
                      ? navigate('/child-policy-list')
                      : (reset(),
                        setChildPolicyId(''),
                        setCpEditorData(''),
                        setSingleChildPolicy({}),
                        setIsStatusActive(true));
                  }}
                  className="btn btn-lg"
                  style={{ backgroundColor: warningColor, color: whiteColor }}
                  onMouseEnter={(e) => handleButtonHover(e, whiteColor, warningColor)}
                  onMouseLeave={(e) => handleButtonHover(e, warningColor, whiteColor)}>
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
