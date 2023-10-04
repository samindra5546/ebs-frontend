import React from "react";
import { Controller } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";

export const PolicyTypeTableRows = ({
  index,
  disableDelete = true,
  control,
  remove,
  errors,
}) => {
  const { data: policyTypes } = useQuery([
    "http://localhost:8089/api/v1/refundPolicies/policyTypes",
  ]);
  return (
    <tr key={index}>
      <td>
        <Controller
          control={control}
          name={`policyMethods.${index}.policyTypeId`}
          render={({ field, fieldState: { error } }) => (
            <>
              <select
                className={`form-select`}
                id="val-policy-type-id"
                name={`policyMethods.${index}.policyTypeId`}
                {...field}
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
              {!!error && (
                <p className="text-danger m-0 error-message">
                  {errors?.policyMethods[index]?.policyTypeId?.message}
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
                type="number"
                name={`policyMethods.${index}.percentage`}
                className="form-control"
                {...field}
              />
              {!!error && (
                <p className="text-danger m-0 error-message">
                  {errors?.policyMethods[index]?.percentage?.message}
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
                type="number"
                name={`policyMethods.${index}.priorDays`}
                className="form-control"
                {...field}
              />
              {!!error && (
                <p className="text-danger m-0 error-message">
                  {errors?.policyMethods[index]?.priorDays?.message}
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
                name={`policyMethods.${index}.adjustmentDays`}
                type="number"
                className="form-control"
                {...field}
              />
              {!!error && (
                <p className="text-danger m-0 error-message">
                  {errors?.policyMethods[index]?.adjustmentDays?.message}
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
