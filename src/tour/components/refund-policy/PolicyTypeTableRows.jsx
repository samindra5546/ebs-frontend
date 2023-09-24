import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";

export const PolicyTypeTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,

  policyTypes = [],
}) => {
  const [percentage, setPercentage] = useState(0);
  const [percentageFieldDisabled, setPercentageFieldDisabled] = useState(true);
  const [daysFieldDisabled, setDaysFieldDisabled] = useState(true);
  const [policySelected, setPolicySelected] = useState();

  const handlePolicyTypeChange = (event, index) => {
    let indexInteger = Number(index);
    console.log("event: " + event.target.value);

    if (event.target.value == 1) {
      setPercentageFieldDisabled(false);
      setDaysFieldDisabled(false);
      setPercentage(50);
    }
    if (event.target.value == 0) {
      setPercentageFieldDisabled(true);
      setDaysFieldDisabled(false);
      setPercentage(100);
    }
    setPolicySelected(event.target.value);
  };

  const percentageChangeHandler = (event) => {
    setPercentage(Number(event.target.value));
  };
  return (
    <tr key={index}>
      <td>
        <Controller
          control={control}
          name={`policyTypes.${index}.id`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                {...field}
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                id="val-policy-type-id"
                name={`policyTypes.${index}.id`}
                onChange={(event) => handlePolicyTypeChange(event, index)}
              >
                <option value={""} hidden>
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
          name={`policyTypes.${index}.percentage`}
          // defaultValue={percentage}
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <>
              <input
                type="number"
                name={`policyTypes.${index}.percentage`}
                className="form-control"
                /*value={percentage}
                disabled={percentageFieldDisabled}
                onChange={percentageChangeHandler}*/
                onBlur={onBlur}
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
          name={`policyTypes.${index}.priorDays`}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                type="number"
                /*disabled={daysFieldDisabled}*/
                name={`policyTypes.${index}.priorDays`}
                className="form-control"
                {...field}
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
          name={`policyTypes.${index}.adjustDays`}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                name={`policyTypes.${index}.adjustDays`}
                type="number"
                /*disabled={daysFieldDisabled}*/
                className="form-control"
                {...field}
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
