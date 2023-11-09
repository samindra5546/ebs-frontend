import React, { Fragment } from "react";
import { Controller } from "react-hook-form";
import { convertToTitleCase } from "../../../../utilities/helperUtils";

const TextInputController = ({
  control = {},
  name = "",
  placeholder = "",
  defaultValue = "",
  type = "text",
  readOnly = false,
  hideErrorMessage = false,
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <input
            type={type}
            className="form-control"
            id={`input-${name}`}
            placeholder={placeholder || `Enter ${convertToTitleCase(name)}`}
            {...field}
            readOnly={readOnly}
          />

          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? "This field is required"}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default TextInputController;
