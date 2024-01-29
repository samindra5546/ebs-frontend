import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup';
import MyJoditEditor from '../../../tour/components/hook-form-components/MyJoditEditor';
import { useLocation } from 'react-router-dom'
import FormLabel from '../../../shared/components/FormLabel'
import PageTitle from '../../../shared/components/Pagetitle'
import { useGetQuery, usePostMutation, usePutMutation } from '../../../shared/api/Mutations'
import { RefundPolicyDetails } from './RefundPolicyDetails';
import { CustomInput, CustomCheck } from '../../../shared/hook-form-components';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';

export const RefundPolicySetup = () => {
  const {state} = useLocation();
  const inputFormRef = useRef(null);
  const [refundPolicyId, setRefundPolicyId] = useState(null);
  const [currentRefundPolicy, setCurrentRefundPolicy] = useState({});
  const [usedPolicyTypeIds, setUsedPolicyTypeIds] = useState({});
  const policyTypeIds = Object.freeze({
    fullRefundId: 1,
    partialRefundId: 2,
    noRefundId: 3
  });

  const rpSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      description: yup.string().trim(),
      isActive: yup.boolean(),
      policyDetails: yup.array().of(
        yup.object().shape({
          policyTypeId: yup
            .number()
            .typeError("Must be a valid type")
            .required("Policy type is required"),
          refundPercentage: yup
            .number()
            .typeError("Must be a number")
            .required("Refund Percentage is required")
            .test(
              "partial-refund",
              "Must be greater than 0 and less than 100 for Partial Refund",
              function (value) {
                const policyTypeId = this.parent.policyTypeId;
                return !(policyTypeId === policyTypeIds.partialRefundId) || (value > 0 && value < 100);
              }
            ),
          priorDaysFrom: yup
            .number()
            .typeError("Must be a number")
            .required("Prior Days From is required")
            .min(0, "Cannot be negative"),
          priorDaysTo: yup
            .number()
            .typeError("Must be a number")
            .required("Prior Days From is required")
            .min(0, "Cannot be negative"),
          maxAdjustmentDays: yup
            .number()
            .typeError("Must be a number")
            .required("Max Adjustment Days is required")
            .min(0, "Cannot be negative"),
        }),
      ),
    })
    .required();

  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    defaultValues: {
      policyDetails: [{
        policyTypeId: '',
        refundPercentage: 0,
        priorDaysFrom: 0,
        priorDaysTo: 0,
        maxAdjustmentDays: 0
      }]
    },
    resolver: yupResolver(rpSchema)
  });

  const {
    fields: policyMethodFields,
    append: appendPolicyMethod,
    remove: removePolicyMethod
  } = useFieldArray({
    control,
    name: 'policyDetails',
  });

  const { data: policyTypeList } = useGetQuery(
    ['policy_type'],
    `/refundPolicies/policyTypes`
  );

  const { mutate: rpCreateMutate } = usePostMutation(`/refundPolicies`, {
    onSuccess: (response) => {
      const data = response?.data?.data;
      setFormValues(data);
      setCurrentRefundPolicy(data);
      setRefundPolicyId(data.id);
    }
  });

  const { mutate: rpUpdateMutate } = usePutMutation(
    `/refundPolicies/${refundPolicyId}`,
    {
      onSuccess: (response) => {
        const data = response?.data?.data;
        setFormValues(data);
        setCurrentRefundPolicy(data);
      }
    }
  );

  const onSubmit = (data) => {
    if (!refundPolicyId) {
      rpCreateMutate(data);
    } else {
      rpUpdateMutate(data);
    }
  };

  const populateInputFields = (data) => {
    setFormValues(data);
    setRefundPolicyId(data?.id);
    setCurrentRefundPolicy(data);
    scrollToFormHead();
  }

  const scrollToFormHead = () => {
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  }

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

  const setFormValues = (data) => {
    clearErrors();
    setValue('name', data?.name);
    setValue('description', data?.description);
    setValue('isActive', data?.isActive);
    if (data?.policyDetails?.length > 0) {
      policyMethodFields.push(...data.policyDetails);
      policyMethodFields.length = data?.policyDetails?.length;
      data?.policyDetails?.map((item, index) => {
        updateUsedPolicyIds(index, item.policyTypeId);
        setValue(`policyDetails.${index}.policyTypeId`, item.policyTypeId);
        setValue(`policyDetails.${index}.refundPercentage`, item.refundPercentage);
        setValue(`policyDetails.${index}.priorDaysFrom`, item.priorDaysFrom);
        setValue(`policyDetails.${index}.priorDaysTo`, item.priorDaysTo);
        setValue(`policyDetails.${index}.maxAdjustmentDays`, item.maxAdjustmentDays);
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
        activeMenu="Refund Policy Setup"
        motherMenu="Refund Policy"
        pageContent="Refund Policy Setup"
      />

      <div className="d-flex justify-content-between align-items-center p-1 mb-2">
        <h2>
          Refund Policy Setup
        </h2>
        <CreateOrBackToList
          path={'/hotel-refund-policy-list'}
          type='list'
        />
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
                    <MyJoditEditor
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
              <div className="card-body pt-3">
                {policyMethodFields?.map((item, index) => (
                  <RefundPolicyDetails
                    key={item.id}
                    index={index}
                    control={control}
                    watch={watch}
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

        <div className='mt-3 mb-5'>
          <div className='row'>
            <div className='form-group p-0'>
              <div className='col-lg-12 p-0 text-end'>
                <button type='submit' className='btn btn-secondary me-3'>
                  {!refundPolicyId ? 'Save Policy' : 'Update Policy'}
                </button>
                <button
                  type='button'
                  className='btn btn-outline-secondary me-3'
                  onClick={() => {
                    if (!refundPolicyId) {
                      reset();
                      clearErrors();
                      setFormValues({});
                      setUsedPolicyTypeIds({});
                    } else {
                      setFormValues(currentRefundPolicy);
                    }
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
