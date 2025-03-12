import React, { useEffect, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAmountInput,
  CustomEditor,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components/index';
import useHookForm from '../../../shared/hooks/useHookForm';
import { calculateTourPackage, stepFourSchema } from './packageSchema';
import StepButtons from './StepButtons';

const StepFour = ({
  prevStep,
  nextStep,
  formData,
  setFormData,
  packageId,
  childPolicyData,
  render,
  isDetailsLoading
}) => {
  const { data: dataRefundPolicyList } = useGetQuery(
    ['refund_policies'],
    `/refundPolicies/dropdown`
  );

  const { data: dataGeneralPolicy } = useGetQuery(
    ['general_policy'],
    `/generalPolicies`,
    {
      onSuccess: (res) => {
        setValue('defaultMarkup', res?.defaultMarkup ?? 0);
      }
    }
  );

  const [calcValue, setCalcValue] = useState({
    netPrice: 0,
    salePrice: 0,
    discountPrice: 0
  });

  const {
    handleSubmit,
    setValue,
    getValues,
    control,
    trigger,
    formState: { errors, dirtyFields }
  } = useHookForm({
    schema: stepFourSchema({
      defaultMarkup: dataGeneralPolicy?.defaultMarkup,
      isDefaultMarkupInPercentage:
        dataGeneralPolicy?.isDefaultMarkupInPercentage
    }),
    defaultValues: formData
  });

  // This post/save is internally an update operation in the backend
  const { mutate: updateStep, isLoading } = usePostMutation(
    '/tourPackages/save/stepFour',
    {
      onSuccess: () => stepForward()
    }
  );

  const [
    netVal,
    currentMarkUp,
    isCurrentMarkupInPercentage,
    discount,
    isDiscountInPercentage
  ] = useWatch({
    control,
    name: [
      'netPrice',
      'currentMarkUp',
      'isCurrentMarkupInPercentage',
      'discount',
      'isDiscountInPercentage'
    ]
  });

  function stepForward() {
    updateCentralState();
    nextStep();
  }

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

  const onSubmit = (data) => {
    const {
      refundPolicyId,
      childPolicyIds,
      otherPolicy,
      cancellationText,
      netPrice,
      currentMarkUp,
      isCurrentMarkupInPercentage,
      discount,
      isDiscountInPercentage
    } = data ?? {};

    const payload = {
      packageId,
      refundPolicyId,
      otherPolicy,
      cancellationText,
      currentMarkUp,
      isDiscountInPercentage,
      childPolicyId: childPolicyIds,
      packageCostPricePerPerson: netPrice,
      isCurrentMarkUpInPercentage: isCurrentMarkupInPercentage,
      isGeneralDiscountApplicable: !!discount,
      generalDiscount: discount
    };

    updateStep(payload);
  };

  const checkRefundPolicy = () => {
    if (!formData?.refundPolicyId) return;

    const idx = dataRefundPolicyList?.findIndex(
      (i) => i?.id === formData?.refundPolicyId
    );

    if (idx != -1) {
      setValue('refundPolicyId', formData?.refundPolicyId);
    } else {
      setValue('refundPolicyId', '');
    }
  };

  const checkChildPolicy = () => {
    if (!formData?.childPolicyIds) return;

    const idx = childPolicyData?.findIndex(
      (i) => i?.value === formData?.childPolicyIds
    );

    if (idx != -1) {
      setValue('childPolicyIds', formData?.childPolicyIds);
    } else {
      setValue('childPolicyIds', '');
    }
  };

  function updateCentralState() {
    const refundPolicyId = getValues('refundPolicyId');
    const childPolicyId = getValues('childPolicyIds');

    setFormData((prev) => ({
      ...prev,
      stepFour: {
        ...getValues(),
        refundPolicyId: refundPolicyId ? Number(refundPolicyId) : '',
        childPolicyIds: childPolicyId ? Number(childPolicyId) : ''
      }
    }));
  }

  useEffect(() => {
    setCalcValue(
      calculateTourPackage({
        netVal,
        currentMarkUp,
        isCurrentMarkupInPercentage,
        defaultMarkup: dataGeneralPolicy?.defaultMarkup
          ? dataGeneralPolicy.defaultMarkup
          : 0,
        isDefaultMarkupInPercentage:
          dataGeneralPolicy?.isDefaultMarkupInPercentage,
        discount,
        isDiscountInPercentage
      })
    );
  }, [
    netVal,
    currentMarkUp,
    isCurrentMarkupInPercentage,
    discount,
    dataGeneralPolicy?.defaultMarkup,
    dataGeneralPolicy?.isDefaultMarkupInPercentage,
    isDiscountInPercentage
  ]);

  useEffect(() => {
    checkRefundPolicy();
  }, [dataRefundPolicyList, formData?.refundPolicyId]);

  useEffect(() => {
    checkChildPolicy();
  }, [childPolicyData, formData?.childPolicyIds]);

  // prevent decimal points in percentage inputs
  const handlePercentageInput = (e) => {
    // if percentage is selected and user tries to input a decimal point, prevent it
    if (isDiscountInPercentage && (e.key === '.' || e.key === ',')) {
      e.preventDefault();
    }
  };

  // remove decimal points from value when switching to percentage
  const handleDiscountTypeChange = (value) => {
    if (value === true) {
      const currentDiscount = getValues('discount');
      if (currentDiscount && currentDiscount.toString().includes('.')) {
        setValue('discount', Math.floor(currentDiscount));
      }
    }
  };

  return (
    <>
      {render
        ? render({
            // isValid,
            handleNext: () => {
              if (Object.keys(dirtyFields).length) {
                // Form is modified
                updateCentralState();
              }
            }
          })
        : null}

      {isDetailsLoading ? (
        <div
          className="w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ minHeight: '40vh' }}>
          <Loader />
        </div>
      ) : (
        <form
          className="form-valide"
          onSubmit={handleSubmit(onSubmit)}
          noValidate>
          <div className="card">
            <AppCardHeader title="Policy Setup" />

            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    name="refundPolicyId"
                    control={control}
                    label="Refund Policy"
                    isClearable
                    options={dataRefundPolicyList?.map((refundPolicy) => ({
                      value: refundPolicy?.id,
                      label: refundPolicy?.displayName
                    }))}
                  />
                </div>

                <div className="col-lg-6">
                  <div className="form-group mb-3">
                    <CustomSelect
                      control={control}
                      name="childPolicyIds"
                      label="Child Policy"
                      options={childPolicyData}
                      isClearable
                    />
                  </div>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomInput
                    label="Cancellation Disclamer"
                    defaultValue={formData?.cancellationText}
                    placeholder="Write Cancellation Disclaimer"
                    control={control}
                    name="cancellationText"
                    isMultiline
                    conditions={{ rows: 2 }}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-12">
                  <div className="mb-2">
                    <FormLabel title="Other Policy" />
                  </div>
                  <CustomEditor control={control} name="otherPolicy" />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <AppCardHeader title="Payment Details" />

            <div className="card-body">
              <div
                className="d-flex flex-column justify-content-end align-items-end gap-2 w-lg-50"
                style={{ marginLeft: 'auto' }}>
                <CustomAmountInput
                  control={control}
                  label="Package Cost Price :"
                  placeholder="__"
                  isRequired
                  name="netPrice"
                />
                <CustomAmountInput
                  control={control}
                  value={dataGeneralPolicy?.defaultMarkup ?? 0}
                  label="Default Mark Up :"
                  name="defaultMarkup"
                  currency={
                    dataGeneralPolicy?.isDefaultMarkupInPercentage ? (
                      <span>% &nbsp;&nbsp;&nbsp;</span>
                    ) : (
                      'BDT'
                    )
                  }
                  conditions={{
                    disabled: true,
                    readOnly: true
                  }}
                />
                <CustomAmountInput
                  control={control}
                  value={calcValue.netPrice?.toFixed(2)}
                  label="Package Sales Price (Default Markup) :"
                  name="defaultMarkupVal"
                  placeholder="__"
                  conditions={{
                    disabled: true,
                    readOnly: true
                  }}
                />
                <CustomAmountInput
                  control={control}
                  label="Current Markup :"
                  name="currentMarkUp"
                  placeholder="__"
                  currency={
                    isCurrentMarkupInPercentage ? (
                      <span>% &nbsp;&nbsp;&nbsp;</span>
                    ) : (
                      'BDT'
                    )
                  }>
                  <Controller
                    name="isCurrentMarkupInPercentage"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            value={false}
                            checked={value === false}
                            onChange={() => {
                              onChange(false);
                              trigger();
                            }}
                            id="isCurrentMarkupInPercentageFalse"
                          />
                          <label
                            className="form-check-label mb-0"
                            htmlFor="isCurrentMarkupInPercentageFalse">
                            Amount
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            value={true}
                            checked={value === true}
                            onChange={() => {
                              onChange(true);
                              trigger();
                            }}
                            id="isCurrentMarkupInPercentageTrue"
                          />
                          <label
                            className="form-check-label mb-0"
                            htmlFor="isCurrentMarkupInPercentageTrue">
                            Percentage
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </CustomAmountInput>
                <CustomAmountInput
                  control={control}
                  value={calcValue.salePrice?.toFixed(2)}
                  label="Package Sales Price (Current Markup):"
                  name="defaultMarkupVal"
                  conditions={{
                    disabled: true,
                    readOnly: true
                  }}
                />
                <CustomAmountInput
                  control={control}
                  label="Discount in Web :"
                  name="discount"
                  placeholder="__"
                  currency={
                    isDiscountInPercentage ? (
                      <span>% &nbsp;&nbsp;&nbsp;</span>
                    ) : (
                      'BDT'
                    )
                  }
                  conditions={{
                    onKeyDown: isDiscountInPercentage
                      ? handlePercentageInput
                      : undefined,

                    onBlur: isDiscountInPercentage
                      ? (e) => {
                          if (e.target.value.includes('.')) {
                            const cleanValue = Math.floor(
                              parseFloat(e.target.value)
                            );
                            setValue('discount', cleanValue);
                            e.target.value = cleanValue;
                          }
                        }
                      : undefined
                  }}>
                  <Controller
                    name="isDiscountInPercentage"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            value={false}
                            checked={value === false}
                            onChange={() => {
                              onChange(false);
                              trigger();
                            }}
                            id="isDiscountInPercentageAmount"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="isDiscountInPercentageAmount">
                            Amount
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            value={true}
                            checked={value === true}
                            onChange={() => {
                              onChange(true);
                              handleDiscountTypeChange(true);
                              trigger();
                            }}
                            id="isDiscountInPercentagePercentage"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="isDiscountInPercentagePercentage">
                            Percentage
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </CustomAmountInput>
                <hr className="w-100 w-lg-50" />
                <CustomAmountInput
                  control={control}
                  value={calcValue.discountPrice?.toFixed(2)}
                  label="Package Sales Price (After Discount) :"
                  name="salePrice"
                  conditions={{
                    disabled: true,
                    readOnly: true
                  }}
                />
              </div>
              <FormLabel title="[All Prices are Shown as Per Person]" />
            </div>
          </div>

          <StepButtons
            handleStepBackward={stepBackward}
            handleStepForward={stepForward}
            mutationType="update"
            isMutationLoading={isLoading}
          />
        </form>
      )}
    </>
  );
};

export default StepFour;

