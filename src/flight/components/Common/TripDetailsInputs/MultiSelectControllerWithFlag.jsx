import React from "react";
import { Controller } from "react-hook-form";
import ReactSelectForControllerWithFlag from "./ReactSelectForControllerWithFlag";

const MultiSelectControllerWithFlag = ({
  control = {},
  flagFieldName = "",
  listFieldName = "",
  isActive = false,
  listOptions = [],
  defaultFlagType = "None",
}) => {
  return (
    <Controller
      control={control}
      name={flagFieldName}
      defaultValue={defaultFlagType}
      render={({ field }) => {
        return (
          <ReactSelectForControllerWithFlag
            control={control}
            field={field}
            disabledStatus={!isActive}
            listFieldName={listFieldName}
            listOptions={listOptions}
          />
        );
      }}
    />
  );
};

export default MultiSelectControllerWithFlag;
