import React from 'react';
import { CustomInput, CustomSelect } from '../../../shared/hook-form-components';

export const RefundPolicyDetails = ({
  index,
  fields,
  control,
  watch,
  setValue,
  clearErrors,
  append,
  remove,
  policyTypeList,
  policyTypeIds,
  usedPolicyTypeIds,
  updateUsedPolicyIds
}) => {
  const handlePolicyTypeChange = (e, handler, index) => {
    handler(e);
    const selectedPolicyTypeId = parseInt(e.target.value);
    const isFullRefund = selectedPolicyTypeId === policyTypeIds.fullRefundId;
    const isNoRefund = selectedPolicyTypeId === policyTypeIds.noRefundId;

    if (isFullRefund || isNoRefund) {
      clearErrors(`policyDetails.${index}.refundPercentage`);
      if (isFullRefund) {
        setValue(`policyDetails.${index}.refundPercentage`, 100);
        setValue(`policyDetails.${index}.maxAdjustmentDays`, 0);
      } else {
        setValue(`policyDetails.${index}.refundPercentage`, 0);
        setValue(`policyDetails.${index}.maxAdjustmentDays`, 0);
      }
    } else {
      setValue(`policyDetails.${index}.refundPercentage`, 0);
      setValue(`policyDetails.${index}.maxAdjustmentDays`, 0);
    }

    updateUsedPolicyIds(index, selectedPolicyTypeId);
  };

  return (
    <div className="p-3 mt-1">
      <div className="row p-3 position-relative" style={{ boxShadow: '0px 1px 5px #bbb', borderRadius: '7px' }}>
        <div className="col-lg-11">
          <div className="row">
            <div className="col-lg-3 col-md-6 mb-3">
              <CustomSelect
                name={`policyDetails.${index}.policyTypeId`}
                control={control}
                placeholder="Select One..."
                label="Policy Type"
                isRequired={true}
                inlineLabel={false}
                options={policyTypeList}
                handleChange={(e, handler) => handlePolicyTypeChange(e, handler, index)}
                isOptionDisabled={(option) =>
                  Object.values(usedPolicyTypeIds).find(
                    (value) => option.id === value &&
                      (value === policyTypeIds.fullRefundId ||
                        value === policyTypeIds.noRefundId)) != undefined
                }
              />
            </div>
            <div className="col-lg-3 col-md-6 mb-3">
              <CustomInput
                name={`policyDetails.${index}.refundPercentage`}
                control={control}
                placeholder="Type Here..."
                label="Refund Percentage"
                isRequired={true}
                inlineLabel={false}
                conditions={{
                  disabled:
                    parseInt(watch(`policyDetails.${index}.policyTypeId`)) === policyTypeIds.noRefundId ||
                    parseInt(watch(`policyDetails.${index}.policyTypeId`)) === policyTypeIds.fullRefundId
                }}
              />
            </div>
            <div className="col-lg-2 col-md-6 mb-3">
              <CustomInput
                name={`policyDetails.${index}.priorDaysFrom`}
                control={control}
                placeholder="Type Here..."
                label="Prior Days From"
                isRequired={true}
                inlineLabel={false}
              />
            </div>
            <div className="col-lg-2 col-md-6 mb-3">
              <CustomInput
                name={`policyDetails.${index}.priorDaysTo`}
                control={control}
                placeholder="Type Here..."
                label="Prior Days To"
                isRequired={true}
                inlineLabel={false}
              />
            </div>
            <div className="col-lg-2 col-md-6 mb-3">
              <CustomInput
                name={`policyDetails.${index}.maxAdjustmentDays`}
                control={control}
                placeholder="Type Here..."
                label="Max Adj. Days"
                isRequired={true}
                inlineLabel={false}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-1 pe-0">
          <p className="d-none d-lg-block d-xl-block d-xxl-block" style={{ marginTop: '28px' }}></p>
          <button
            type="button"
            className="btn btn-sm btn-success mb-3"
            style={{ padding: '10px' }}
            onClick={() => append({
              policyTypeId: null,
              refundPercentage: 0,
              priorDaysFrom: 0,
              priorDaysTo: 0,
              maxAdjustmentDays: 0
            }, { shouldFocus: false })}>
            <span className="fa fa-plus-circle"></span>
          </button>
          <button
            type="button"
            disabled={fields?.length <= 1}
            className="btn btn-sm btn-danger mb-3 ms-2"
            style={{ padding: '10px' }}
            onClick={() => {
              remove(index);
              updateUsedPolicyIds(index, null);
            }}>
            <span className="fa fa-trash"></span>
          </button>
        </div>
      </div>
    </div>
  );
};
