import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import ReactSelectForController from "./ReactSelectForController";

const ReactSelectForControllerWithFlag = ({
  control = {},
  field = {},
  listFieldName = "",
  disabledStatus = false,
  listOptions = [],
}) => {
  const conditions = [
    { title: "None", value: "None" },
    { title: "All", value: "All" },
    { title: "Only", value: "Only" },
    { title: "All Except", value: "AllExcept" },
  ];

  useEffect(() => {
    if (disabledStatus) {
      field?.onChange("None");
    }
  }, [disabledStatus]);

  const selectorDisabled = Boolean(["None", "All"].includes(field?.value));

  return (
    <div className="row">
      <div className="col-lg-4">
        <select
          className="form-select text-capitalize"
          id="val-roleId"
          name="val-roleId"
          disabled={disabledStatus}
          {...field}
        >
          {conditions?.map((item) => (
            <option value={item.value} key={item.value}>
              {item.title}
            </option>
          ))}
        </select>
      </div>

      <div className="col-lg-8">
        <Controller
          control={control}
          name={listFieldName}
          defaultValue={[]}
          rules={{ required: !disabledStatus && !selectorDisabled }}
          render={({ field, fieldState: { error } }) => (
            <ReactSelectForController
              field={field}
              error={error}
              disabledStatus={disabledStatus || selectorDisabled}
              listOptions={listOptions}
            />
          )}
        />
      </div>
    </div>
  );
};

export default ReactSelectForControllerWithFlag;
