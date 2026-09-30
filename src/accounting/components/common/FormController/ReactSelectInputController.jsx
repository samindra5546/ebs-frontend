// --- third-party packages ---
import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';

// --- other modules ---
import VirtualizedMenuList from '@/common/components/CustomInputComponents/VirtualizedMenuList';
import { convertToTitleCase } from '@/utilities/helperUtils';

const ReactSelectInputController = ({
  control = {},
  name = '',
  options = [],
  readOnly = false,
  isMulti = false,
  isLoading = false,
  defaultValue = isMulti ? [] : '',
  hideErrorMessage = false,
  labelKey = 'name',
  valueKey = 'id',
  isClearable = false,
  placeholder = '',
  className,
  id,
  ...rest
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        const getOptionLabel = useMemo(
          () => (option) => convertToTitleCase(option?.[labelKey]),
          [labelKey]
        );
        const getOptionValue = useMemo(
          () => (option) => option?.[valueKey],
          [valueKey]
        );
        const autoPlaceholder = useMemo(
          () => (isMulti ? 'Select one or more' : '--- Select ---'),
          [isMulti]
        );

        const selectedOption = useMemo(() => {
          // Return the option OBJECT from `options`, not a rebuilt {id, name}: react-
          // select recognises the current value by reference when it opens the menu
          // (that is how it lands on - and scrolls to - the selected option), and
          // matches it via getOptionValue, which reads `valueKey` - a rebuilt object
          // with hardcoded `id` never matched for any other valueKey.
          return options.find((o) => o?.[valueKey] === value) ?? null;
        }, [value, options, valueKey, labelKey]);

        const handleSelectChange = (newValue) => {
          const selectedOption = isMulti ? newValue : newValue?.[valueKey];
          onChange(selectedOption);
        };

        return (
          <Fragment>
            <Select
              isMulti={isMulti}
              inputId={id ? `input-${id}` : null}
              classNamePrefix="select"
              className={className}
              placeholder={placeholder || autoPlaceholder}
              isClearable={isClearable}
              isLoading={isLoading}
              isDisabled={readOnly}
              options={options}
              getOptionLabel={getOptionLabel}
              getOptionValue={getOptionValue}
              onChange={handleSelectChange}
              value={isMulti ? value : selectedOption}
              components={{ MenuList: VirtualizedMenuList }}
              menuPortalTarget={window?.document?.body}
              {...rest}
            />

            {!hideErrorMessage && error && (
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

export default ReactSelectInputController;
