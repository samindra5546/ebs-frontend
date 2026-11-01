// --- third-party packages ---
import React, { Fragment, useMemo, useState } from 'react';
import { Controller } from 'react-hook-form';
import Select, { components as reactSelectComponents } from 'react-select';
import CreatableSelect from 'react-select/creatable';

// --- @accounting module ---
import useGET from '@accounting/hooks/use-get.hook';

// --- other modules ---
import VirtualizedMenuList from '@/common/components/CustomInputComponents/VirtualizedMenuList';

// Override react-select inline styles so CSS classes win
const reactSelectStyles = {
  control: (base, state) => ({
    ...base,
    boxShadow: state.isFocused ? 'none' : base.boxShadow,
    borderColor: state.isFocused ? 'var(--focus-highlight)' : base.borderColor
  }),
  menu: (base) => ({ ...base, zIndex: 9999 })
};

const AccReactSelectInputController = ({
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
  onInputChange = () => {},
  onChangeHandler = () => {},
  optionMaxWidth = '200px',
  asyncOptionsUrl = null,
  // When true, clicking the dropdown re-fetches asyncOptionsUrl instead of
  // reusing whatever React Query already has cached for that query key.
  isRefresh = false,
  // 'auto' | true | false - see VirtualizedMenuList.
  virtualize = 'auto'
}) => {
  // isRefresh also defers the FIRST fetch until the dropdown is actually
  // opened, not just re-fetches on later opens - otherwise every row that
  // mounts with isRefresh (e.g. a table's default empty row on page load)
  // would fire its asyncOptionsUrl request immediately, before the user ever
  // touches it. Non-isRefresh consumers are unaffected: hasOpenedOnce starts
  // `true` for them, so `shouldFetchAsync` behaves exactly as before (fetch
  // as soon as asyncOptionsUrl is present).
  const [hasOpenedOnce, setHasOpenedOnce] = useState(!isRefresh);
  const shouldFetchAsync =
    Boolean(asyncOptionsUrl) && (!isRefresh || hasOpenedOnce);

  const {
    data,
    isLoading: asyncLoading,
    refetch
  } = useGET(asyncOptionsUrl, null, shouldFetchAsync);

  const _options =
    data?.data?.map((option) => ({
      ...option,
      [labelKey]: option[labelKey] || '',
      [valueKey]: option[valueKey] || ''
    })) || [];

  const initialList = Boolean(asyncOptionsUrl) ? _options : options;
  const availableDropdownList = Array.isArray(initialList) ? initialList : [];

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        // const selectedOption = useMemo(() => {
        //   return isMulti
        //     ? value
        //     : {
        //         id: value,
        //         name: options?.find((o) => o?.[valueKey] === value)?.name
        //       };
        // }, [isMulti, value, options]);

        const selectedOption = useMemo(() => {
          if (isMulti) {
            return value;
          } else {
            // The option OBJECT itself, so react-select recognises the value
            // by reference when the menu opens - that is what makes it land
            // on (and scroll to) the selected option instead of the first
            // one. A rebuilt {valueKey, labelKey} copy never matched.
            // Falls back to the old shape while options are still loading.
            return (
              availableDropdownList?.find((o) => o?.[valueKey] === value) ?? {
                [valueKey]: value,
                [labelKey]: undefined
              }
            );
          }
        }, [isMulti, value, availableDropdownList, labelKey, valueKey]);

        const handleSelectChange = (option) => {
          const newValue = isMulti ? option : (option?.[valueKey] ?? null);
          onChange(newValue);
          onChangeHandler(option);
        };

        return (
          <Fragment>
            <Select
              isMulti={isMulti}
              virtualize={virtualize}
              menuShouldScrollIntoView
              inputId={name}
              isLoading={Boolean(asyncOptionsUrl) ? asyncLoading : isLoading}
              components={{ MenuList: VirtualizedMenuList }}
              isDisabled={readOnly}
              options={availableDropdownList}
              isOptionDisabled={(option) => option?.['disabled']}
              getOptionLabel={(option) => option?.[labelKey]}
              getOptionValue={(option) => option?.[valueKey]}
              onInputChange={onInputChange}
              onMenuOpen={() => {
                if (!isRefresh || !asyncOptionsUrl) return;
                // First open: flip shouldFetchAsync true and let React Query
                // fire the now-enabled query itself. Later opens: force a
                // real re-fetch instead of serving the cached result.
                if (!hasOpenedOnce) setHasOpenedOnce(true);
                else refetch();
              }}
              classNamePrefix="select"
              styles={reactSelectStyles}
              placeholder={
                placeholder
                  ? placeholder
                  : isMulti
                    ? 'Select one or more'
                    : '- Select -'
              }
              onChange={handleSelectChange}
              value={value == null || value === '' ? null : selectedOption}
              menuPortalTarget={document?.body}
              isClearable={isClearable}
              formatOptionLabel={(option, { context }) => (
                // <span
                //   style={{
                //     color: '#000000'
                //   }}>
                //   {option[labelKey]}
                // </span>

                <div
                  style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: optionMaxWidth, // Set a fixed width for truncation
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  title={context === 'value' ? option[labelKey] : undefined} // Add a title attribute to show a tooltip on hover
                >
                  {option[labelKey]}
                </div>
              )}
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

export const AccCreatableSelectInputController = ({
  control = {},
  name = '',
  options = [],
  defaultValue = '',
  hideErrorMessage = false,

  isClearable = true,
  onInputChange = () => {},
  onChangeHandler = () => {},
  onCreateOption = () => {},
  // Optional - when provided, an extra "Create and Edit" row renders below
  // the list (and below react-select's own native "Create ..." row) for
  // whatever the user has typed. Left undefined, this component's menu is
  // unchanged - only Supplier/Customer's Group field opts in.
  onCreateAndEdit = null
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        const selectedOption = useMemo(() => {
          if (!value) return null;
          return (
            options.find((opt) => opt.value === value) || {
              value,
              label: value
            }
          );
        }, [value, options]);

        const handleSelectChange = (option) => {
          onChange(option?.value ?? '');
          onChangeHandler(option);
        };

        // Appends one extra clickable row after react-select's own menu
        // content, only while the typed text doesn't already match an
        // existing option - mirrors the same condition react-select uses
        // internally to decide whether to show its own "Create ..." row.
        // onMouseDown + preventDefault (not onClick) fires before the
        // input's own blur would otherwise close the menu first.
        const CreateAndEditMenuList = (menuListProps) => {
          const inputValue = menuListProps?.selectProps?.inputValue?.trim();
          const hasExactMatch = options.some(
            (opt) => opt?.label?.toLowerCase() === inputValue?.toLowerCase()
          );

          return (
            <reactSelectComponents.MenuList {...menuListProps}>
              {menuListProps.children}
              {inputValue && !hasExactMatch && (
                <div
                  className="select-create-and-edit-option"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onCreateAndEdit(inputValue);
                  }}
                  style={{
                    padding: '0.5rem 0.75rem',
                    cursor: 'pointer',
                    borderTop: '0.0625rem solid var(--sidebar-popup-border)'
                  }}>
                  Create and Edit &quot;{inputValue}&quot;
                </div>
              )}
            </reactSelectComponents.MenuList>
          );
        };

        return (
          <Fragment>
            <CreatableSelect
              isClearable={isClearable}
              options={options}
              placeholder={'Select or create'}
              classNamePrefix="select"
              styles={reactSelectStyles}
              value={selectedOption}
              onChange={handleSelectChange}
              onCreateOption={onCreateOption}
              onInputChange={onInputChange}
              components={
                onCreateAndEdit
                  ? { MenuList: CreateAndEditMenuList }
                  : undefined
              }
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

export default AccReactSelectInputController;
