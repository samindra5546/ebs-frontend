import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import { VirtualizedReactSelectMenu } from './ReactSelectInputController';

const AirportSelectInputController = ({
  control = {},
  name = '',
  options = [],
  readOnly = false,
  isMulti = false,
  isLoading = false,
  defaultValue = isMulti ? [] : '',
  hideErrorMessage = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        const selectedOption = useMemo(() => {
          return isMulti
            ? value
            : {
                code: value,
                name: options.find((o) => o.code === value)?.name
              };
        }, [isMulti, value, options]);

        const handleSelectChange = (option) => {
          const newValue = isMulti ? option : option?.code;
          onChange(newValue);
        };

        return (
          <Fragment>
            <Select
              isMulti={isMulti}
              menuShouldScrollIntoView
              inputId={name}
              isLoading={isLoading}
              components={{ MenuList: VirtualizedReactSelectMenu }}
              isDisabled={readOnly}
              options={options}
              getOptionLabel={(option) => option?.name}
              getOptionValue={(option) => option?.code}
              classNamePrefix="select"
              placeholder={isMulti ? 'Select one or more' : '--- Select ---'}
              onChange={handleSelectChange}
              value={!value ? value : selectedOption}
              menuPortalTarget={document?.body}
            />

            {!hideErrorMessage && !!error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

export default AirportSelectInputController;

