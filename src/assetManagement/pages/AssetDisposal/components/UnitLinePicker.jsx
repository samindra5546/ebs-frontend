// --- third-party packages ---
import React from 'react';
import Select, { components } from 'react-select';

// --- local ---
import { unitMatchesSearch } from '../AssetDisposal.config';

const LINE_SELECT_STYLES = {
  control: (base, state) => ({
    ...base,
    minHeight: '2rem',
    border: 0,
    borderBottom: `1px solid ${state.isFocused ? 'var(--focus-highlight)' : 'transparent'}`,
    borderRadius: 0,
    boxShadow: 'none',
    background: 'transparent'
  }),
  indicatorSeparator: () => ({ display: 'none' }),
  menu: (base) => ({ ...base, minWidth: '22rem' }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 })
};

const MenuWithSearchMore = (props) => (
  <components.Menu {...props}>
    {props.children}
    <div
      role="button"
      className="px-3 py-2 border-top text-primary small"
      onMouseDown={(event) => {
        event.preventDefault();
        props.selectProps.onSearchMore?.(props.selectProps.inputValue);
      }}>
      Search more…
    </div>
  </components.Menu>
);

const SELECT_COMPONENTS = { Menu: MenuWithSearchMore };

const formatUnitOption = (unit, { context }) =>
  context === 'menu' ? (
    <div className="d-flex align-items-baseline gap-3">
      <span className="fw-semibold text-nowrap">{unit.unitCode}</span>
      <span className="text-muted text-truncate">
        {[unit.serialOrModelNo, unit.assetName].filter(Boolean).join(' · ')}
      </span>
    </div>
  ) : (
    <span>
      {unit.unitCode}
      {unit.serialOrModelNo && (
        <span className="text-muted ms-1">({unit.serialOrModelNo})</span>
      )}
    </span>
  );

const UnitLinePicker = ({
  value,
  options,
  onChange,
  onSearchMore,
  autoFocus = false,
  isDisabled = false,
  isLoading = false
}) => (
  <Select
    classNamePrefix="select"
    styles={LINE_SELECT_STYLES}
    components={SELECT_COMPONENTS}
    value={value}
    options={options}
    getOptionValue={(option) => String(option.value)}
    getOptionLabel={(option) => option.unitCode}
    formatOptionLabel={formatUnitOption}
    filterOption={(option, input) => unitMatchesSearch(option.data, input)}
    onChange={(option) => option && onChange(option)}
    onSearchMore={onSearchMore}
    autoFocus={autoFocus}
    openMenuOnFocus={!value}
    isDisabled={isDisabled}
    isLoading={isLoading}
    placeholder="Search code or serial…"
    noOptionsMessage={() => 'No matching asset'}
    menuPortalTarget={document.body}
    menuPosition="fixed"
  />
);

export default UnitLinePicker;
