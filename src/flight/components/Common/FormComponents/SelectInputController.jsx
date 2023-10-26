import React, { Fragment } from "react";
import { Controller } from "react-hook-form";

const SelectInputController = ({
  control = {},
  name = "",
  defaultValue = "",
  options = [],
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <select
            className="form-select"
            id="val-organizationId"
            name="val-organizationId"
            {...field}
          >
            <option value={""} hidden>
              -- Select --
            </option>
            {options?.length ? (
              options?.map(({ name = "", id = 0 }) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))
            ) : (
              <option value={""} disabled className="text-center">
                No options available
              </option>
            )}
          </select>

          {!!error && (
            <p className="text-danger m-0">
              {error?.message ?? "This field is required"}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default SelectInputController;
