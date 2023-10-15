import React from "react";
import { Controller } from "react-hook-form";
import RbdCreatableSelect from "./RbdCreatableSelect";

const MultiRbdController = ({
  control = {},
  listFieldName = "",
  isActive = true,
}) => {
  return (
    <Controller
      control={control}
      name={listFieldName}
      defaultValue={[]}
      render={({ field, fieldState: { error } }) => (
        <RbdCreatableSelect
          field={field}
          error={error}
          disabledStatus={!isActive}
        />
      )}
    />
  );
};

export default MultiRbdController;
