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
  const [policySelected, setPolicySelected] = useState(-1);

  const handlePolicyTypeChange = (event) => {
    console.log(event.target.value);
    setPolicySelected(event.target.value);
  };
  useEffect(() => {
    if (policySelected === 0) {
      setPercentage(100);
      setPercentageFieldDisabled(true);
      setDaysFieldDisabled(false);
    } else if (policySelected === 1) {
      setPercentage(50);
      setPercentageFieldDisabled(false);
      setDaysFieldDisabled(false);
    }
  }, [policySelected]);
  return (
    <tr key={index}>
      <td>
        <Controller
          control={control}
          name={"Refund Policy Type"}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select ${
                  error?.message ? "border-danger" : ""
                }`}
                id="val-policy-type-id"
                name="policyTypeId"
                onChange={(event) => handlePolicyTypeChange(event)}
                {...field}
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
          name={"Percentage"}
          defaultValue={percentage}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                type="number"
                disabled={false}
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
          name={"Prior Days"}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                type="number"
                disabled={false}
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
          name={"Max. Adjustment Days"}
          defaultValue={0}
          render={({ field, fieldState: { error } }) => (
            <>
              <input
                type="number"
                disabled={false}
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
