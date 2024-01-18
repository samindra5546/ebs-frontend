import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup';
import MyJoditEditor from '../../../tour/components/hook-form-components/MyJoditEditor';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions'
import { useLocation } from 'react-router-dom'
import { ChildPolicyMethod } from './ChildPolicyMethod'
import FormLabel from '../../../shared/components/FormLabel'
import PageTitle from '../../../shared/components/Pagetitle'
import { useGetQuery, usePostMutation, usePutMutation } from '../../../shared/api/Mutations'

export const ChildPolicySetup = () => {
  const {state} = useLocation();
  const inputFormRef = useRef(null);
  const [isCreate, setIsCreate] = useState(true);
  const [isStatusActive, setIsStatusActive] = useState(true);
  const [childPolicyId, setChildPolicyId] = useState(null);
  const [currentChildPolicy, setCurrentChildPolicy] = useState({});
  const [fullPayUsed, setFullPayUsed] = useState(false);
  const [noPayUsed, setNoPayUsed] = useState(false);
  const fullPayId = 1;
  const partialPayId = 2;
  const noPayId = 3;

  const cpSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      description: yup.string().trim(),
      isActive: yup.boolean(),
      policyMethods: yup.array().of(
        yup.object().shape({
          policyType: yup
            .number()
            .typeError("Must be a valid type")
            .required("Policy type is required"),
          fee: yup
            .number()
            .typeError("Must be a number")
            .required("Fee is required")
            .test(
              "full-or-partial-pay",
              "Fee must be greater than 0 for Full and Partial Pay",
              function (value) {
                const policyType = this.parent.policyType;
                return !(policyType === fullPayId || policyType === partialPayId) || value > 0;
              }
            )
            .test(
              "zero-pay",
              "Fee must be 0 for Zero Pay",
              function (value) {
                const policyType = this.parent.policyType;
                return !(policyType === noPayId) || value <= 0;
              }
            ),
          ageFrom: yup
            .number()
            .typeError("Must be a number")
            .required("From age is required")
            .min(0, "Age cannot be negative")
            .test(
              "from-age-validation",
              "From Age must less than To Age",
              function (value, context) {
                const ageTo = context?.parent?.ageTo;
                return value < ageTo;
              }
            ),
          ageTo: yup
            .number()
            .typeError("Must be a number")
            .required("To age is required")
            .min(0, "Age cannot be negative")
            .test(
              "to-age-validation",
              "To Age must greater than From Age",
              function (value, context) {
                const ageFrom = context?.parent?.ageFrom;
                return value > ageFrom;
              }
            ),
        }),
      ),
    })
    .required();

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    reset,
    setError,
    watch,
    trigger,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    defaultValues: {
      policyMethods: [{ policyType: '', fee: '', ageFrom: '', ageTo: '' }]
    },
    resolver: yupResolver(cpSchema)
  });

  const {
    fields: policyMethodFields,
    append: appendPolicyMethod,
    remove: removePolicyMethod
  } = useFieldArray({
    control,
    name: 'policyMethods',
  });

  const { data: policyTypeList } = useGetQuery(
    ['policy_type'],
    `/childPolicies/policyTypes`
  );

  const { mutate: cpCreateMutate } = usePostMutation(`/childPolicies`, {
    onSuccess: (response) => {
      const data = response?.data?.data;
      setIsCreate(false);
      setFormValues(data);
      setCurrentChildPolicy(data);
      setChildPolicyId(data.id);
      setIsStatusActive(data.isActive);
    }
  });

  const { mutate: cpUpdateMutate } = usePutMutation(
    `/childPolicies/${childPolicyId}`,
    {
      onSuccess: (response) => {
        const data = response?.data?.data;
        setFormValues(data);
        setCurrentChildPolicy(data);
        setIsStatusActive(data.isActive);
      }
    }
  );

  const onSubmit = (data) => {
    if (isCreate) {
      cpCreateMutate(data);
    } else {
      cpUpdateMutate(data);
    }
  };

  const populateInputFields = (data) => {
    setFormValues(data);
    setChildPolicyId(data?.id);
    setIsCreate(false);
    setCurrentChildPolicy(data);
    setIsStatusActive(data.isActive);
    scrollToFormHead();
  }

  const scrollToFormHead = () => {
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  }

  const setFormValues = (data) => {
    clearErrors();
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    if (data?.policyMethods?.length > 0) {
      policyMethodFields.push(...data.policyMethods);
      policyMethodFields.length = data?.policyMethods?.length;
      data?.policyMethods?.map((item, index) => {
        if (!fullPayUsed && item.policyTypeValue === fullPayId) {
          setFullPayUsed(true);
        }
        if (!noPayUsed && item.policyTypeValue === noPayId) {
          setNoPayUsed(true);
        }
        setValue(`policyMethods.${index}.policyType`, item.policyTypeValue);
        setValue(`policyMethods.${index}.fee`, item.fee);
        setValue(`policyMethods.${index}.ageFrom`, item.ageFrom);
        setValue(`policyMethods.${index}.ageTo`, item.ageTo);
      });
    }
  };

  useEffect(() => {
    if (state) {
      populateInputFields(state);
    }
  }, [state, policyTypeList]);

  return (
    <>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Child Policy Setup"
        motherMenu="Child Policy"
        pageContent="Child Policy Setup"
      />

      <div className="d-flex justify-content-between align-items-center p-1 mb-2">
        <h2>
          Child Policy Setup
        </h2>
        <CreateOrBackToList
          path={'/hotel-child-policy-list'}
          title={'Back To List'}
        />{' '}
      </div>

      <form
        className="form-valide"
        action="#"
        method="post"
        onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Setup Info</h4>
              </div>
              <div className="card-body">
                <div className='row'>
                  <div className='col-xl-10'>
                    <div className='form-group mb-3 row'>
                      <div className='col-lg-2 col-form-label'>
                        <FormLabel title="Name" id="name" required={true}/>
                      </div>

                      <div className='col-lg-6'>
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Enter Policy Name'
                          {...register('name')}
                        />
                        {errors && (
                          <p className='text-danger m-0'>
                            {errors.name?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className='col-xl-10'>
                    <div className='form-group mb-3 row'>
                      <div className='col-lg-2 col-form-label'>
                        <FormLabel title='Description' id='description'/>
                      </div>

                      <div className='col-lg-8'>
                        <MyJoditEditor
                          control={control}
                          name='description'
                        />
                        {errors && (
                          <p className='text-danger m-0'>
                            {errors.description?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className='col-xl-10'>
                    <div className='form-group mb-3 row'>
                      <div className='col-lg-2 col-form-label'>
                        <FormLabel title='Status' id='status' />
                      </div>

                      <div className='col-lg-8'>
                        <div className='form-check form-switch'>
                          <input
                            defaultChecked={isStatusActive}
                            className='form-check-input'
                            role='switch'
                            type='checkbox'
                            onClick={() => {
                              setIsStatusActive(!isStatusActive)
                            }}
                            {...register('isActive')}
                          />
                          <p className='form-check-label'>
                            {isStatusActive ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='col-lg-12'>
            <div className='card'>
              <div className='card-header'>
                <h4 className='card-title'>Policy Method</h4>
              </div>
              <div className='card-body'>
                {policyMethodFields?.map((item, index) => (
                  <ChildPolicyMethod
                    key={index}
                    index={index}
                    watch={watch}
                    setValue={setValue}
                    getValues={getValues}
                    clearErrors={clearErrors}
                    fields={policyMethodFields}
                    append={appendPolicyMethod}
                    remove={removePolicyMethod}
                    policyTypeList={policyTypeList}
                    register={register}
                    errors={errors}
                    trigger={trigger}
                    fullPayId={fullPayId}
                    partialPayId={partialPayId}
                    noPayId={noPayId}
                    fullPayUsed={fullPayUsed}
                    setFullPayUsed={setFullPayUsed}
                    noPayUsed={noPayUsed}
                    setNoPayUsed={setNoPayUsed}
                  />
                ))}
                <div className={policyMethodFields?.length > 0 && 'mt-2'}>
                  <button
                    type='button'
                    className='btn btn-primary'
                    onClick={() => appendPolicyMethod(
                      { policyType: '', fee: '', ageFrom: '', ageTo: '' },
                      { shouldFocus: false })}>
                    {policyMethodFields?.length > 0 ? 'Add More' : 'Add New Policy Method'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='mt-3 mb-5'>
          <div className='row'>
            <div className='form-group p-0'>
              <div className='col-lg-12 p-0 text-end'>
                <button type='submit' className='btn btn-secondary me-3'>
                  {isCreate ? 'Save Policy' : 'Update Policy'}
                </button>
                <button
                  type='button'
                  className='btn btn-outline-secondary me-3'
                  onClick={() => {
                    if (isCreate) {
                      reset();
                      clearErrors();
                      setFormValues({});
                    } else {
                      setFormValues(currentChildPolicy);
                    }
                  }}>
                  Reset
                </button>
                {!isCreate && (
                  <button
                    type='button'
                    className='btn btn-primary me-3'
                    onClick={() => {
                      reset();
                      clearErrors();
                      setFormValues({});
                      setIsCreate(true);
                      setChildPolicyId(null);
                      setCurrentChildPolicy({});
                      scrollToFormHead();
                    }}>
                    Create New
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};
