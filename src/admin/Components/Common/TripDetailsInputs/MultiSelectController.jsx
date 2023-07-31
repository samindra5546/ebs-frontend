import React from "react";
import { Controller } from "react-hook-form";
import ReactSelectForController from "./ReactSelectForController";

const MultiSelectController = ({
  control = {},
  listFieldName = "",
  listOptions = [],
  isActive = true,
}) => {
  return (
    <Controller
      control={control}
      name={listFieldName}
      defaultValue={[]}
      rules={{ required: isActive }}
      render={({ field, fieldState: { error } }) => (
        <ReactSelectForController
          field={field}
          error={error}
          disabledStatus={!isActive}
          listOptions={listOptions}
        />
      )}
    />
  );
};

export default MultiSelectController;
