import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useLocation } from 'react-router-dom';
import { ChildPolicyMethod } from './ChildPolicyMethod';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { CustomInput, CustomCheck } from '../../../shared/hook-form-components';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';

export const ChildPolicySetup = () => {
  const { state } = useLocation();
  const inputFormRef = useRef(null);
  const [usedPolicyTypeIds, setUsedPolicyTypeIds] = useState({});

  const policyTypeIds = Object.freeze({
    fullPayId: 1,
    partialPayId: 2,
    noPayId: 3
  });

  const [formValues, setFormValues] = useState(
    state
      ? state
      : {
          id: null,
          name: '',
          description: '',
          isActive: true,
          policyMethods: [
            {
              policyTypeId: null,
              fee: 0,
              ageFrom: 0,
              ageTo: 0
            }
          ]
        }
  );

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
          policyTypeId: yup
            .number()
            .typeError('Must be a valid type')
            .required('Policy type is required'),
          fee: yup
            .number()
            .typeError('Must be a number')
            .required('Fee is required')
            .test(
              'full-or-partial-pay',
              'Fee must be greater than 0 for Full and Partial Pay',
              function (value) {
                const policyType = this.parent.policyTypeId;
                return (
                  !(
                    policyType === policyTypeIds.fullPayId ||
                    policyType === policyTypeIds.partialPayId
                  ) || value > 0
                );
              }
            )
            .test('zero-pay', 'Fee must be 0 for Zero Pay', function (value) {
              const policyType = this.parent.policyTypeId;
              return !(policyType === policyTypeIds.noPayId) || value <= 0;
            }),
          ageFrom: yup
            .number()
            .typeError('Must be a number')
            .required('From age is required')
            .min(0, 'Age cannot be negative')
            .test(
              'from-age-validation',
              'From Age must less than To Age',
              function (value, context) {
                const ageTo = context?.parent?.ageTo;
                return value < ageTo;
              }
            ),
          ageTo: yup
            .number()
            .typeError('Must be a number')
            .required('To age is required')
            .min(0, 'Age cannot be negative')
            .test(
              'to-age-validation',
              'To Age must greater than From Age',
              function (value, context) {
                const ageFrom = context?.parent?.ageFrom;
                return value > ageFrom;
              }
            )
        })
      )
    })
    .required();

  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    trigger,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    defaultValues: formValues,
    resolver: yupResolver(cpSchema)
  });

  const {
    fields: policyMethodFields,
    append: appendPolicyMethod,
    remove: removePolicyMethod
  } = useFieldArray({
    control,
    name: 'policyMethods'
  });

  const { data: policyTypeList } = useGetQuery(
    ['policy_type'],
    `/childPolicies/policyTypes`
  );

  const { mutate: cpCreateMutate } = usePostMutation('/childPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data?.data);
    }
  });

  const { mutate: cpUpdateMutate } = usePutMutation('/childPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data?.data);
    }
  });

  const onSubmit = (data) => {
    if (!data.id) {
      cpCreateMutate(data);
    } else {
      cpUpdateMutate(data, data.id);
    }
  };

  const updateUsedPolicyIds = (index, value) => {
    if (value) {
      setUsedPolicyTypeIds((prevState) => {
        return {
          ...prevState,
          [index]: value
        };
      });
    } else {
      setUsedPolicyTypeIds((prevState) => {
        const newState = { ...prevState };
        delete newState[index];
        Object.keys(newState).forEach((key) => {
          if (parseInt(key) > index) {
            newState[key - 1] = newState[key];
            delete newState[key];
          }
        });
        return newState;
      });
    }
  };

  const resetUsedPolicyIds = (data) => {
    const initialUsedPolicyIds = {};
    data?.policyMethods?.map((item, index) => {
      initialUsedPolicyIds[index] = item.policyTypeId;
    });
    setUsedPolicyTypeIds(initialUsedPolicyIds);
  };

  useEffect(() => {
    if (state) {
      setFormValues((prevState) => ({ ...prevState, ...state }));
      state?.policyMethods?.map((item, index) => {
        updateUsedPolicyIds(index, item.policyTypeId);
      });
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
        <h2>Child Policy Setup</h2>
        <CreateOrBackToList path={'/hotel-child-policy-list'} type="list" />
      </div>

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Setup Info</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-lg-2">
                    <FormLabel title="Policy Name" required={true} />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      name="name"
                      control={control}
                      placeholder="Type Here..."
                      hideLabel={true}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Description" />
                  </div>

                  <div className="col-lg-8">
                    <MyJoditEditor control={control} name="description" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.description?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-2">
                    <FormLabel title="Status" />
                  </div>

                  <div className="col-lg-10">
                    <CustomCheck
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
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Policy Method</h4>
              </div>
              <div className="card-body">
                {policyMethodFields?.map((item, index) => (
                  <ChildPolicyMethod
                    key={item.id}
                    index={index}
                    control={control}
                    watch={watch}
                    trigger={trigger}
                    setValue={setValue}
                    clearErrors={clearErrors}
                    fields={policyMethodFields}
                    append={appendPolicyMethod}
                    remove={removePolicyMethod}
                    policyTypeList={policyTypeList}
                    policyTypeIds={policyTypeIds}
                    usedPolicyTypeIds={usedPolicyTypeIds}
                    updateUsedPolicyIds={updateUsedPolicyIds}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 mb-5">
          <div className="row">
            <div className="form-group p-0">
              <div className="col-lg-12 p-0 text-end">
                <button type="submit" className="btn btn-secondary me-3">
                  {!formValues.id ? 'Save Policy' : 'Update Policy'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary me-3"
                  onClick={() => {
                    reset(formValues);
                    resetUsedPolicyIds(formValues);
                  }}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

