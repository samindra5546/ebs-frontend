import React, { Fragment } from "react";
import { Controller } from "react-hook-form";
import { convertToTitleCase } from "../../../../utilities/helperUtils";

const TextAreaInputController = ({
  control = {},
  name = "",
  placeholder = "",
  defaultValue = "",
  rowNumber = 4,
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
          <textarea
            className="form-control"
            rows={rowNumber}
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

export default TextAreaInputController;
