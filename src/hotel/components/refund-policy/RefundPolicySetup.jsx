import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import * as yup from 'yup';
import { useLocation } from 'react-router-dom';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { useGetQuery, usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import { CustomInput, CustomCheck, CustomSelect } from '../../../shared/hook-form-components';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

export const RefundPolicySetup = () => {
  const {state} = useLocation();
  const inputFormRef = useRef(null);

  const units = Object.freeze([
    {
      name: 'H - Hour',
      value: 'H'
    },
    {
      name: 'D - Days',
      value: 'D'
    }
  ]);

  const policyTypeIds = Object.freeze({
    fullRefundId: 1,
    partialRefundId: 2,
    noRefundId: 3
  });

  const refundTypeIds = Object.freeze({
    refundableId: 1,
    nonRefundableId: 2
  });

  const [formValues, setFormValues] = useState(state ? state : {
    id: null,
    name: '',
    refundTypeId: null,
    policyTypeId: null,
    rangeFrom: 0,
    rangeTo: 0,
    unit: null,
    refundPercentage: 0,
    penaltyPercentage: 100,
    isActive: true
  });

  const rpSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Policy name is required')
        .max(100, 'Policy name should be less than 100 characters'),
      refundTypeId: yup
        .number()
        .required("Refund Type is required")
        .typeError("Must be a number"),
      policyTypeId: yup
        .mixed()
        .nullable()
        .when('refundTypeId', {
          is: refundTypeIds.refundableId,
          then: () =>
            yup
              .mixed()
              .required("Policy Type is required")
              .typeError("Must be a number")
        }),
      rangeFrom: yup
        .number()
        .min(0, "Cannot be less than 0")
        .required("Range From is required")
        .typeError("Must be a number"),
      rangeTo: yup
        .number()
        .min(-1, "Cannot be less than -1")
        .required("Range To is required")
        .typeError("Must be a number"),
      unit: yup.string()
        .trim()
        .required("Unit is required")
        .typeError("Must be a valid Unit"),
      refundPercentage: yup
        .number()
        .required("Refund Percentage is required")
        .typeError("Must be a number")
        .min(0)
        .max(100),
      penaltyPercentage: yup.number()
        .typeError("Must be a number")
        .min(0)
        .max(100),
      isActive: yup.boolean(),
    })
    .required();

  const {
    handleSubmit,
    getValues,
    setValue,
    watch,
    reset,
    control,
  } = useHookForm({
    mode: 'all',
    defaultValues: formValues,
    resolver: yupResolver(rpSchema)
  });

  const { data: policyTypeList } = useGetQuery(
    ['policy_type'],
    `/refundPolicies/policyTypes`
  );

  const { data: refundTypeList } = useGetQuery(
    ['refund_type'],
    `/refundPolicies/refundTypes`
  );

  const {
    mutate: rpCreateMutate,
    isLoading: rpCreateLoading
  } = usePostMutation('/refundPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data?.data);
    }
  });

  const {
    mutate: rpUpdateMutate,
    isLoading: rpUpdateLoading
  } = usePutMutation('/refundPolicies', {
    onSuccess: (response) => {
      setFormValues(response?.data?.data);
    }
  });

  const onSubmit = (data) => {
    if (!data.id) {
      rpCreateMutate(data);
    } else {
      rpUpdateMutate(data, data.id);
    }
  };

  const handleRefundTypeChange = (e, handler) => {
    handler(e);
    if (parseInt(e.target.value) === refundTypeIds.nonRefundableId) {
      setValue('policyTypeId', '');
    }
  }

  const handlePolicyTypeChange = (e, handler) => {
    handler(e);
  }

  const handleRefundPercentageChange = (e, handler) => {
    handler(e);
    setValue('penaltyPercentage', 100 - getValues('refundPercentage'));
  }

  useEffect(() => {
    if (state) {
      setFormValues(prevState => ({...prevState, ...state}));
    }
  }, [state, policyTypeList, refundTypeList]);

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

                  <div className="col-lg-5">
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
                    <FormLabel title="Refund Type" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomSelect
                      name={'refundTypeId'}
                      control={control}
                      placeholder="Select One..."
                      hideLabel={true}
                      options={refundTypeList}
                      handleChange={(e, handler) => handleRefundTypeChange(e, handler)}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Policy Type" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomSelect
                      name={'policyTypeId'}
                      control={control}
                      placeholder="Select One..."
                      hideLabel={true}
                      options={policyTypeList}
                      handleChange={(e, handler) => handlePolicyTypeChange(e, handler)}
                      conditions={{
                        disabled: parseInt(watch('refundTypeId')) === refundTypeIds.nonRefundableId
                      }}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Range From" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomInput
                      type="number"
                      name="rangeFrom"
                      control={control}
                      placeholder="Type Here..."
                      isNumberLeftAlign={true}
                      hideLabel={true}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Range To" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomInput
                      type="number"
                      name="rangeTo"
                      control={control}
                      placeholder="Type Here..."
                      isNumberLeftAlign={true}
                      hideLabel={true}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Unit" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomSelect
                      name={'unit'}
                      control={control}
                      placeholder="Select One..."
                      hideLabel={true}
                      options={units}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Refund Percentage" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomInput
                      type="number"
                      name="refundPercentage"
                      control={control}
                      placeholder="Type Here..."
                      isNumberLeftAlign={true}
                      hideLabel={true}
                      onChange={(e, handler) => handleRefundPercentageChange(e, handler)}
                      conditions={{
                        step: '0.01'
                      }}
                    />
                  </div>
                </div>

                <div className="row mt-4 mb-3">
                  <div className="col-lg-2">
                    <FormLabel title="Penalty Percentage" required={true} />
                  </div>

                  <div className="col-lg-5">
                    <CustomInput
                      type="number"
                      name="penaltyPercentage"
                      control={control}
                      placeholder="Type Here..."
                      isNumberLeftAlign={true}
                      hideLabel={true}
                      conditions={{
                        disabled: true,
                        step: '0.01'
                      }}
                    />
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
        </div>

        <div className="mt-2 mb-4">
          <CustomSubmit
            loading={!formValues.id ? rpCreateLoading : rpUpdateLoading}
            updateMood={!!formValues.id}
            onReset={() => reset(formValues)}
          />
        </div>
      </form>
    </>
  );
};
