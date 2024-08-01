import PropTypes from 'prop-types';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import FormLabel from '../components/FormLabel';
import { useDebounce } from '../hooks/useDebounce';

/**
 * @typedef {'start' | 'center' | 'end' | 'between' | 'around'} Separator
 */

/**
 * CustomAdvanceSelect Component - A customizable advanced select input component.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomAdvanceSelect
 *   name="mySelect"
 *   label="Select Options"
 *   defaultValue={null}
 *   options={[
 *     { label: "Option 1", value: 1 },
 *     { label: "Option 2", value: 2 }
 *   ]}
 *   control={controlInstance}
 *   hideLabel={false}
 *   isRequired={true}
 *   isLoading={false}
 *   isMultiSelect={false}
 *   isSearchable={true}
 *   isClearable={true}
 *   isCreatable={false}
 *   inlineLabel={true}
 *   customStyles={{ backgroundColor: 'lightgray' }}
 *   getOptionLabel={(opt) => opt.label}
 *   getOptionValue={(opt) => opt.value}
 *   onChange={handleSelectChange}
 *   onCreateOption={handleCreateOption}
 *   onSearch={handleSearch}
 *   onBlur={handleBlur}
 *   separator="between"
 *   position="4/8"
 * />
 *
 * @param {Object}   props - The properties of the CustomAdvanceSelect component.
 * @param {string}   props.name - The name of the input field.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {Array}    [props.options] - An array of options for the select input.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {boolean}  [props.isLoading=false] - Whether the component is in a loading state.
 * @param {boolean}  [props.isMultiSelect=false] - Whether multiple values can be selected.
 * @param {boolean}  [props.isSearchable=true] - Whether the input is searchable.
 * @param {boolean}  [props.isClearable=true] - Whether the input is clearable.
 * @param {boolean}  [props.isCreatable=false] - Whether new options can be created.
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isLabelCenter=true] - Whether the label should be displayed in center position.
 * @param {boolean}  [props.isLabelCenter=false] - Whether to center the label with input field.
 * @param {Object}   [props.customStyles={}] - Additional custom styles for the component.
 * @param {Function} [props.getOptionLabel] - Function to extract the label from an option.
 * @param {Function} [props.getOptionValue] - Function to extract the value from an option.
 * @param {Function} [props.onChange] - Callback function triggered on input change.
 * @param {Function} [props.onCreateOption] - Callback function triggered when a new option is created.
 * @param {Function} [props.onSearch] - Callback function triggered on input search.
 * @param {Function} [props.onBlur] - Callback function triggered on input blur.
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * // This means justify-content-start
 * ```
 * @param {string}   [props.position='4/8'] - Position of the component (columns).
 *
 * - The position prop specifies the number of columns for label and input field,
 *   formatted as 'label-columns/input-columns'.
 *
 * - Default value is '4/8', meaning 4 columns for the label and 8 columns for the input field.
 *
 * Example:
 * ```js
 * position="3/9"
 * // This means 3 columns for the label and 9 columns for the input field.
 * ```
 * @param {object}   [props.otherProps] - Any other additional props supported by the Select component.
 * @returns {JSX.Element} - React component representing the CustomAdvanceSelect.
 */

const CustomAdvanceSelect = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  hideLabel = false,
  isRequired = false,
  isLoading = false,
  isMultiSelect = false,
  isSearchable = true,
  isClearable = true,
  isCreatable = false,
  inlineLabel = true,
  isLabelCenter = false,
  customStyles = {},
  getOptionLabel = (opt) =>
    'label' in opt
      ? opt.label
      : 'displayName' in opt
        ? opt.displayName
        : opt?.name,
  getOptionValue = (opt) => ('value' in opt ? opt.value : opt?.id),
  onChange,
  onCreateOption,
  onSearch = (newValue, action) => {},
  onBlur,
  separator = 'between',
  position = '4/8', // 4 columns for label & 8 columns for field
  ...otherProps
}) => {
  const [localOptions, setLocalOptions] = useState(options);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearchInput = useDebounce(searchInput, 500);
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const handleCreateOption = (newValue, handler) => {
    if (newValue?.trim() == '') return;
    const newOpt = {
      label: newValue,
      value: newValue.toLowerCase().replace(/\W/g, '')
    };
    setLocalOptions((prevState) => [...prevState, newOpt]);

    if (onChange) {
      onChange(newOpt, { action: 'create' }, handler);
    } else {
      handler(newOpt);
    }
  };

  useEffect(() => {
    if (!options) return;
    setLocalOptions(options);
  }, [options]);

  useEffect(() => {
    onSearch(
      debouncedSearchInput
      // , { action: 'input-change' }
    );
  }, [debouncedSearchInput]);

  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={
            inlineLabel
              ? `col-lg-${positionValue[0]} ${
                  isLabelCenter ? 'align-self-center' : ''
                }`
              : 'col-lg-12'
          }>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {!isCreatable ? (
                <Select
                  {...field}
                  id={name}
                  inputId={name}
                  onChange={
                    onChange
                      ? (selectedOption, triggeredAction) =>
                          onChange(
                            selectedOption,
                            triggeredAction,
                            field.onChange
                          )
                      : field.onChange
                  }
                  value={field.value ? field.value : null}
                  isLoading={isLoading}
                  isDisabled={isLoading}
                  isMulti={isMultiSelect}
                  isSearchable={isSearchable}
                  isClearable={isClearable}
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  options={options}
                  onInputChange={(newValue) => setSearchInput(newValue)}
                  onBlur={onBlur ? onBlur : field.onBlur}
                  className="basic-multi-select"
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10,
                      ...customStyles
                    })
                  }}
                  {...otherProps}
                />
              ) : (
                <CreatableSelect
                  {...field}
                  id={name}
                  inputId={name}
                  onChange={
                    onChange
                      ? (selectedOption, triggeredAction) =>
                          onChange(
                            selectedOption,
                            triggeredAction,
                            field.onChange
                          )
                      : field.onChange
                  }
                  value={field.value ? field.value : null}
                  isLoading={isLoading}
                  isDisabled={isLoading}
                  isMulti={isMultiSelect}
                  isClearable={isClearable}
                  options={onCreateOption ? options : localOptions}
                  getOptionLabel={getOptionLabel}
                  getOptionValue={getOptionValue}
                  onCreateOption={
                    onCreateOption
                      ? onCreateOption
                      : (newValue) =>
                          handleCreateOption(newValue, field.onChange)
                  }
                  onInputChange={(newValue) => setSearchInput(newValue)}
                  className="basic-multi-select"
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10,
                      ...customStyles
                    })
                  }}
                  {...otherProps}
                />
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomAdvanceSelect;

// prettier-ignore
CustomAdvanceSelect.propTypes = {
  name        : PropTypes.string.isRequired,
  label       : PropTypes.string,
  defaultValue: PropTypes.any,
  options     : PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.any.isRequired
    })
  ),
  control       : PropTypes.object.isRequired,   // or PropTypes.instanceOf(Control)
  hideLabel     : PropTypes.bool,
  isRequired    : PropTypes.bool,
  isLoading     : PropTypes.bool,
  isMultiSelect : PropTypes.bool,
  isSearchable  : PropTypes.bool,
  isClearable   : PropTypes.bool,
  isCreatable   : PropTypes.bool,
  inlineLabel   : PropTypes.bool,
  isLabelCenter : PropTypes.bool,
  customStyles  : PropTypes.object,
  getOptionLabel: PropTypes.func,
  getOptionValue: PropTypes.func,
  onChange      : PropTypes.func,
  onCreateOption: PropTypes.func,
  onSearch      : PropTypes.func,
  onBlur        : PropTypes.func,
  separator     : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  position      : PropTypes.string,
  ...PropTypes.any  // Other additional props supported by the Select component
};

