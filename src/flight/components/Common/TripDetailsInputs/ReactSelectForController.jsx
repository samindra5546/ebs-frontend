import React, { Fragment, useEffect } from 'react';
import Select from 'react-select';
import { VirtualizedReactSelectMenu } from '../../../../accounting/components/common/FormController/AccReactSelectInputController';

const ReactSelectForController = ({
  field = {},
  error = null,
  disabledStatus = false,
  listOptions = []
}) => {
  useEffect(() => {
    if (disabledStatus) {
      field?.onChange([]);
    }
  }, [disabledStatus]);

  return (
    <Fragment>
      <Select
        isMulti
        menuShouldScrollIntoView
        inputId={field?.name}
        components={{ MenuList: VirtualizedReactSelectMenu }}
        isDisabled={disabledStatus}
        options={listOptions}
        getOptionLabel={(option) => option?.name}
        getOptionValue={(option) => option?.id}
        classNamePrefix="select"
        placeholder="Select one or more"
        style={{
          lineHeight: '40px',
          color: '#7e7e7e',
          paddingLeft: '15px'
        }}
        {...field}
      />

      {!!error && !disabledStatus && (
        // <p className="text-danger m-0">Must select at least one option</p>
        <p className="text-danger m-0">{error?.message}</p>
      )}
    </Fragment>
  );
};

export default ReactSelectForController;
