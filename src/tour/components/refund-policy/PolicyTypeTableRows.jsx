import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";

export const PolicyTypeTableRows = ({
  register,
  errors,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,

  policyTypes ,
}) => {
  const [percentage, setPercentage] = useState(0);
  const [percentageFieldDisabled, setPercentageFieldDisabled] = useState(true);
  const [daysFieldDisabled, setDaysFieldDisabled] = useState(true);
  const [policySelected, setPolicySelected] = useState();


  const handlePolicyTypeChange = (event, index) => {
    let indexInteger = Number(index);
    console.log("event: " + event.target.value);

    /*if (event.target.value == 1) {
      setPercentageFieldDisabled(false);
      setDaysFieldDisabled(false);
      setPercentage(50);
    }
    if (event.target.value == 0) {
      setPercentageFieldDisabled(true);
      setDaysFieldDisabled(false);
      setPercentage(100);
    }
    setPolicySelected(event.target.value);*/
  };

  const percentageChangeHandler = (event) => {
    setPercentage(Number(event.target.value));
  };
  return (
    <tr key={index}>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.policyTypeId`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                {...field}
                className={`form-select ${
                  error?.policyMethods?.message ? "border-danger" : ""
                }`}
                id="val-policy-type-id"
                name={`policyMethods.${index}.policyTypeId`}
                onChange={(event) => handlePolicyTypeChange(event, index)}
                {...register(`policyMethods.${index}.policyTypeId`)}
              >
                <option value={0} hidden>
                  Select one
                </option>
                {policyTypes?.map(({ id, name }) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        />
      </td>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.percentage`}
          // defaultValue={percentage}
          render={({
            field,
            fieldState: { error },
          }) => (
            <>
              <input
                type="number"
                name={`policyMethods.${index}.percentage`}
                className="form-control"
                {...field}
                /*value={percentage}
                disabled={percentageFieldDisabled}
                onChange={percentageChangeHandler}
                onBlur={onBlur}*/
                {...register(`policyMethods.${index}.percentage`)}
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
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.priorDays`}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                type="number"
                /*disabled={daysFieldDisabled}*/
                name={`policyMethods.${index}.priorDays`}
                className="form-control"
                {...field}
                {...register(`policyMethods.${index}.priorDays`)}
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
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.adjustmentDays`}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                name={`policyMethods.${index}.adjustmentDays`}
                type="number"
                /*disabled={daysFieldDisabled}*/
                className="form-control"
                {...field}
                {...register(`policyMethods.${index}.adjustmentDays`)}
                {...register(`policyMethods.${index}.adjustmentDays`)}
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
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() => remove(index)}
        >
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>
  );
};
