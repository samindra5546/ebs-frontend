import React from "react";
import { Controller } from "react-hook-form";
import Select from "react-select";

const CustomConditionalSelector = ({
  control = {},
  fieldPrefix = "",
  isDisabled = false,
  options = [],
}) => {
  const conditions = [
    { title: "None", value: "None" },
    { title: "All", value: "All" },
    { title: "Only", value: "Only" },
    { title: "All Except", value: "AllExcept" },
  ];

  return (
    <Controller
      control={control}
      name={`${fieldPrefix}.condition`}
      defaultValue={"0"}
      render={({ field: { value: condition, ...restField } }) => {
        const selectorDisabled = Boolean(["None", "All"].includes(condition));

        return (
          <div className="row">
            <div className="col-lg-4">
              <select
                className="form-select text-capitalize"
                id="val-roleId"
                name="val-roleId"
                disabled={isDisabled}
                value={condition}
                {...restField}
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
                name={`${fieldPrefix}.value`}
                defaultValue={[]}
                rules={{ required: !selectorDisabled && !isDisabled }}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <Select
                      isMulti
                      isDisabled={selectorDisabled || isDisabled}
                      inputId="val-supplier"
                      options={options?.map((option, i) => ({
                        value: option?.id,
                        label: option?.name,
                      }))}
                      classNamePrefix="select"
                      placeholder="Select one or more"
                      style={{
                        lineHeight: "40px",
                        color: "#7e7e7e",
                        paddingLeft: "15px",
                      }}
                      {...field}
                    />
                    {!!error && !selectorDisabled && !isDisabled && (
                      <p className="text-danger m-0">
                        Must select at least one option
                      </p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        );
      }}
    />
  );
};

export default CustomConditionalSelector;
