import React from "react";
import { Controller } from "react-hook-form";
import Select from "react-select";

const CustomConditionalSelector = ({
  control = {},
  fieldPrefix = "",
  isDisabled = false,
}) => {
  const conditions = [
    { id: 1, value: "only" },
    { id: 2, value: "all-except" },
    { id: 3, value: "all" },
    { id: 4, value: "none" },
  ];

  return (
    <Controller
      control={control}
      name={`${fieldPrefix}.condition`}
      render={({ field: { value: condition, ...restField } }) => {
        const selectorDisabled = !Boolean(["1", "2"].includes(condition));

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
                  <option value={item.id} key={item.id}>
                    {item.value?.replace("-", " ")}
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
                      options={new Array(50).fill(null).map((_, i) => ({
                        value: `option-${Math.floor(Math.random() * 100)}`,
                        label: `very loooooooooooooooong label ${Math.floor(
                          Math.random() * 100
                        )}`,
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
                    {!!error && !selectorDisabled && (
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
