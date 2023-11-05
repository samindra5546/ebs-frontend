import React from "react";
import { Controller } from "react-hook-form";

const SwitchInputController = ({
  control = {},
  name = "",
  defaultValue = true,
  readOnly = false,
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange } }) => (
        <div className="form-check form-switch mt-1">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            readOnly={readOnly}
            checked={value}
            onChange={onChange}
          />
        </div>
      )}
    />
  );
};

export default SwitchInputController;
