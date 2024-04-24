import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import useHookForm from '../../../shared/hooks/useHookForm';

export const ChildPolicySetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const inputFormRef = useRef(null);
  const [childPolicyId, setChildPolicyId] = useState('');
  const [singleChildPolicy, setSingleChildPolicy] = useState({});
  const [isStatusActive, setIsStatusActive] = useState(true);
  const [cpEditorData, setCpEditorData] = useState('');
  const [isFeeApplicable, setIsFeeApplicable] = useState(true);

  const { data: policyTypes } = useGetQuery(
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

  const { mutate: cpAddMutate, isLoading: cpLoading } = usePostMutation(
    '/childPolicies/create',
    {
      onSuccess: (response) => {
        setFormValues(response?.data);
        setChildPolicyId(response?.data?.id);
        setSingleChildPolicy(response?.data);
      }
    }
  );

  const { mutate: cpUpdateMutate, isLoading: cpUpdateLoading } = usePutMutation(
    `childPolicies/update`,
    {
      onSuccess: (response) => {
        setFormValues(response?.data);
        setChildPolicyId(response?.data?.id);
        setSingleChildPolicy(response?.data);
      }
    },
    {
      id: childPolicyId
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
  } = useHookForm({
    schema: cpSchema,
    defaultValues: state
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

  return (
    <>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Child Policy Setup"
        motherMenu="Child Policy / Child Policy List"
        pageContent="Child Policy"
      />

      <div className="d-flex justify-content-end align-items-center p-1 mb-2">
        <CreateOrBackToList path={'/child-policy-list'} type={'list'} />{' '}
      </div>
      <div className="row">
        <form
          className="form-valide"
          action="#"
          method="post"
          onSubmit={handleSubmit(onSubmit)}>
          <div className="col-lg-12">
            <div className="card">
              <AppCardHeader
                title={`${childPolicyId ? 'Update' : 'Create'} Child Policy`}
              />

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
                        <div className="col-lg-4">
                          <FormLabel required title="Child Policy Type" />
                        </div>
                        <div className="col-lg-6">
                          <CustomSelect
                            hideLabel={true}
                            fieldCls={'col-lg-12'}
                            control={control}
                            name={'policyTypeField'}
                            options={policyTypes}
                            defaultValue={state?.policyTypeField}
                            handleChange={handlePolicyTypeChange}
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel required title="Maximum Age (Year)" />
                        </div>
                        <div className="col-lg-6">
                          <CustomInput
                            hideLabel={true}
                            fieldCls={'col-lg-12'}
                            control={control}
                            name="maxAge"
                            placeholder="Enter Max Child Age"
                            type="text"
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel required title=" Fee Percentage" />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            hideLabel={true}
                            fieldCls={'col-lg-12'}
                            control={control}
                            name="feePercentage"
                            placeholder="Enter Fee Percentage"
                            type="text"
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
            <div className="form-group">
              <div className="col-lg-12 text-end">
                {!childPolicyId ? (
                  <button
                    type="submit"
                    className="btn btn-secondary me-3"
                    disabled={cpLoading}>
                    {cpLoading ? `Saving...` : 'Save Policy'}
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-secondary me-3"
                    disabled={cpUpdateLoading}>
                    {cpUpdateLoading ? 'Updating...' : 'Update Policy'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    if (childPolicyId) {
                      setFormValues(singleChildPolicy);
                    } else {
                      reset();
                      setChildPolicyId('');
                      setCpEditorData('');
                      setSingleChildPolicy({});
                      setIsStatusActive(true);
                    }
                  }}>
                  Reset
                </button>
                {childPolicyId && (
                  <button
                    type="button"
                    onClick={() => navigate('/child-policy-list')}
                    className="btn ms-3  btn-danger">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

