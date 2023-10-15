import React, { Fragment, useEffect } from "react";
import CreatableSelect from "react-select/creatable";

const RbdCreatableSelect = ({
  field = {},
  error = null,
  disabledStatus = false,
}) => {
  useEffect(() => {
    if (disabledStatus) {
      field?.onChange([]);
    }
  }, [disabledStatus]);

  return (
    <Fragment>
      <CreatableSelect
        isMulti
        inputId={field?.name}
        classNamePrefix="select"
        placeholder="Type to create new"
        isDisabled={disabledStatus}
        noOptionsMessage={(input) => (!input ? "" : "Type to create new")}
        getOptionValue={({ name }) => name}
        getOptionLabel={({ name }) => name}
        getNewOptionData={(value) => ({
          name: value,
          __isNew__: true,
        })}
        {...field}
      />

      {!!error && !disabledStatus && (
        // <p className="text-danger m-0">Must select at least one option</p>
        <p className="text-danger m-0">{error?.message}</p>
      )}
    </Fragment>
  );
};

export default RbdCreatableSelect;
