import React, { Fragment } from "react";
import { Controller } from "react-hook-form";
import Select from "react-select";
import { FixedSizeList as List } from "react-window";

const ReactSelectInputController = ({
  control = {},
  name = "",
  options = [],
  readOnly = false,
  isMulti = false,
  defaultValue = isMulti ? [] : "",
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field, fieldState: { error } }) => (
        <Fragment>
          <Select
            isMulti={isMulti}
            menuShouldScrollIntoView
            inputId={field?.name}
            components={{ MenuList: VirtualizedReactSelectMenu }}
            isDisabled={readOnly}
            options={options}
            getOptionLabel={(option) => option?.name}
            getOptionValue={(option) => option?.id}
            classNamePrefix="select"
            placeholder={isMulti ? "Select one or more" : "-- Select One --"}
            {...field}
          />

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

// This is a custom component that renders a virtualized list of options.
export const VirtualizedReactSelectMenu = ({ options, children, getValue }) => {
  const optionHeight = 35;
  const { value } = getValue();
  let listHeight = 200;
  if ((children?.length || 1) < 6) {
    listHeight = (children.length || 1) * optionHeight;
  }

  return children.length ? (
    <List
      height={listHeight}
      itemSize={optionHeight}
      itemCount={children.length}
      initialScrollOffset={options.indexOf(value) * optionHeight}
    >
      {({ index, style }) => <li style={style}>{children[index]}</li>}
    </List>
  ) : (
    <div className="p-2 text-light text-center">
      <small>No options available</small>
    </div>
  );
};

export default ReactSelectInputController;
