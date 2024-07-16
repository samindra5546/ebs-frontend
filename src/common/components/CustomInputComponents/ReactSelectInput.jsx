import React, { memo, useMemo } from 'react';
import Select from 'react-select';
import { FixedSizeList } from 'react-window';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const ReactSelectInput = ({
  id = '',
  className = '',
  options = [],
  isMulti = false,
  isLoading = false,
  readOnly = false,
  isClearable = false,
  labelKey = 'name',
  valueKey = 'id',
  onChange = () => {},
  value = ''
}) => {
  const getOptionLabel = useMemo(
    () => (option) => convertToTitleCase(option?.[labelKey]),
    [labelKey]
  );
  const getOptionValue = useMemo(
    () => (option) => option?.[valueKey],
    [valueKey]
  );
  const placeholder = useMemo(
    () => (isMulti ? 'Select one or more' : '--- Select ---'),
    [isMulti]
  );

  const selectedOption = useMemo(() => {
    const selected = options.find((o) => o?.[valueKey] === value);
    return selected ? { id: value, name: selected?.[labelKey] } : null;
  }, [value, options, valueKey, labelKey]);

  const handleSelectChange = (newValue) => {
    const selectedOption = isMulti ? newValue : newValue?.[valueKey];
    onChange(selectedOption);
  };

  return (
    <Select
      isMulti={isMulti}
      inputId={id ? `input-${id}` : null}
      classNamePrefix="select"
      className={className}
      placeholder={placeholder}
      isClearable={isClearable}
      isLoading={isLoading}
      isDisabled={readOnly}
      options={options}
      getOptionLabel={getOptionLabel}
      getOptionValue={getOptionValue}
      onChange={handleSelectChange}
      value={isMulti ? value : selectedOption}
      components={{ MenuList: VirtualizedReactSelectMenu }}
    />
  );
};

const VirtualizedReactSelectMenu = memo(
  ({ options = [], children = [], getValue }) => {
    const optionHeight = 35;
    const value = getValue();

    const listHeight =
      children?.length < 6 ? children?.length * optionHeight : 200;

    const selectedOptionIndex = Array.isArray(value)
      ? options?.findIndex((o) => o?.id === value[0]?.id)
      : options?.findIndex((o) => o?.id === value?.id);
    const initialScrollOffset =
      selectedOptionIndex > 0 ? selectedOptionIndex * optionHeight : 0;

    if (!Array.isArray(children) || children?.length === 0) {
      return (
        <div className="p-2 text-light text-center">
          <small>No options available</small>
        </div>
      );
    }

    return (
      <FixedSizeList
        className="select__menu__list"
        height={listHeight + 2}
        itemSize={optionHeight}
        itemCount={children.length}
        initialScrollOffset={initialScrollOffset}>
        {({ index, style }) => <div style={style}>{children[index] || ''}</div>}
      </FixedSizeList>
    );
  }
);
VirtualizedReactSelectMenu.displayName = 'VirtualizedReactSelectMenu';

export default ReactSelectInput;
