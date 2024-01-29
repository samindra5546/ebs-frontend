import React, { useEffect, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';

export const PolicyTypeTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  errors,
  append,
  setValue,
  cleanErrors,
  policyTypes
}) => {
  const policyTypeId = useWatch({
    control,
    name: `policyMethods.${index}.policyTypeId`,
    defaultValue: 0,
    disabled: false
  });
  const percentage = useWatch({
    control,
    name: `policyMethods.${index}.percentage`,
    defaultValue: 0,
    disabled: false
  });

  const priorDays = useWatch({
    control,
    name: `policyMethods.${index}.priorDays`,
    defaultValue: 0,
    disabled: false
  });

  const adjustmentDays = useWatch({
    control,
    name: `policyMethods.${index}.adjustmentDays`,
    defaultValue: 0,
    disabled: false
  });

  const [percentageDisabled, setPercentageDisabled] = useState(true);
  const [priorDaysDisabled, setPriorDaysDisabled] = useState(true);
  const [adjustmentDaysDisable, setAdjustmentDaysDisable] = useState(true);

  const adjustDaysFields = () => {
    if (priorDays !== 0 && adjustmentDays !== 0) {
      setValue(`policyMethods.${index}.adjustmentDays`, adjustmentDays);
      setValue(`policyMethods.${index}.priorDays`, priorDays);
    }
    cleanAllErrors();
  };
  const cleanAllErrors = () => {
    cleanErrors(`policyMethods.${index}.percentage`);
    cleanErrors(`policyMethods.${index}.adjustmentDays`);
    cleanErrors(`policyMethods.${index}.priorDays`);
  };

  useEffect(() => {
    if (Number.parseInt(policyTypeId) === 1) {
      setValue(`policyMethods.${index}.percentage`, 100);
      adjustDaysFields();
      setPercentageDisabled(true);
      setAdjustmentDaysDisable(false);
      setPriorDaysDisabled(false);
    } else if (Number.parseInt(policyTypeId) === 3) {
      setValue(`policyMethods.${index}.percentage`, 0);
      setValue(`policyMethods.${index}.adjustmentDays`, 0);
      cleanAllErrors();
      setPercentageDisabled(true);
      setAdjustmentDaysDisable(true);
      setPriorDaysDisabled(false);
    } else if (Number.parseInt(policyTypeId) === 2) {
      if (percentage !== 100 && percentage !== 0) {
        setValue(`policyMethods.${index}.percentage`, percentage);
      }
      adjustDaysFields();

      setPercentageDisabled(false);
      setAdjustmentDaysDisable(false);
      setPriorDaysDisabled(false);
    }
  }, [policyTypeId]);

  return (
    <tr key={index}>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.policyTypeId`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  !error && errors?.policyMethods?.[index] ? ' mb-4' : ''
                }`}
                id={`policyMethods.${index}.policyTypeId`}
                name={`policyMethods.${index}.policyTypeId`}
                {...field}
                // onChange={(e) => {
                //   field.onChange(e);
                //   const refundPolicyTypeId = parseInt(e.target.value);

                //   if (refundPolicyTypeId != 2) {
                //     // Disabling the items for id 1 and 3
                //     if (Array.isArray(policyTypes)) {
                //       setPolicyTypes?.((prev) =>
                //         prev.map((policyType) =>
                //           policyType.id === refundPolicyTypeId
                //             ? { ...policyType, disabled: true }
                //             : policyType
                //         )
                //       );
                //     }
                //   }
                // }}
              >
                <option value={0} hidden>
                  Select one
                </option>
                {policyTypes?.map(({ id, name, disabled }) => (
                  <option value={id} key={id} disabled={disabled}>
                    {name}
                  </option>
                ))}
              </select>
              {error && (
                <p className="text-danger m-0 error-message">
                  {error?.message}
                </p>
              )}
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.percentage`}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                {...field}
                type="number"
                id={`policyMethods.${index}.percentage`}
                name={`policyMethods.${index}.percentage`}
                disabled={percentageDisabled}
                className={`form-control ${
                  !error && errors?.policyMethods?.[index] ? ' mb-4' : ''
                }`}
              />
              {error && (
                <p className="text-danger m-0 error-message">
                  {error?.message}
                </p>
              )}
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.priorDays`}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                {...field}
                type="number"
                id={`policyMethods.${index}.priorDays`}
                name={`policyMethods.${index}.priorDays`}
                pattern="[0-9]"
                disabled={priorDaysDisabled}
                className={`form-control ${
                  !error && errors?.policyMethods?.[index] ? ' mb-4' : ''
                }`}
              />
              {error && (
                <p className="text-danger m-0 error-message">
                  {error?.message}
                </p>
              )}
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.adjustmentDays`}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                {...field}
                id={`policyMethods.${index}.adjustmentDays`}
                name={`policyMethods.${index}.adjustmentDays`}
                type="number"
                pattern="[0-9]"
                disabled={adjustmentDaysDisable}
                className={`form-control ${
                  !error && errors?.policyMethods?.[index] ? ' mb-4' : ''
                }`}
              />
              {!!error && (
                <p className="text-danger m-0 error-message">
                  {error?.message}
                </p>
              )}
            </>
          )}
        />
      </td>
      <td className="text-center">
        <button
          id={`add-tooltip-${index}`}
          type="button"
          className={`btn btn-lg btn-success shadow px-2 py-0 ${
            errors?.policyMethods?.[index] ? 'mb-4' : ''
          }`}
          data-toggle="tooltip"
          data-placement="top"
          title="Add Policy Method"
          onClick={() =>
            append({
              policyTypeId: 0,
              percentage: 0,
              priorDays: 0,
              adjustmentDays: 0
            })
          }>
          <i className="bi bi-plus-circle-fill"></i>
        </button>
      </td>
      <td className="text-center">
        <button
          id={`delete-tooltip-${index}`}
          type="button"
          className={`btn btn-lg btn-danger shadow px-2 py-0 ms-2 ${
            errors?.policyMethods?.[index] ? 'mb-4' : ''
          }`}
          data-toggle="tooltip"
          data-placement="top"
          title="Delete Policy Method"
          disabled={disableDelete}
          onClick={() => {
            if (index > 0) remove(index);
          }}>
          <i className="bi bi-trash-fill"></i>
        </button>
      </td>
    </tr>
  );
};
