// --- third-party packages ---
import React, { useMemo, useState } from 'react';
// import { useRef } from 'react';
import { Button } from 'react-bootstrap';
// import { BsUpcScan } from 'react-icons/bs';
import { MdDelete } from 'react-icons/md';
import Select, { components } from 'react-select';

// --- other modules ---
// import {
//   notifyError,
//   notifySuccess,
//   notifyWarning
// } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  hasValue,
  isSameUnit,
  unitColumnsWithData,
  unitMatchesSearch
} from '../AssetDisposal.config';
// import { findUnitByScan } from '../AssetDisposal.config';
import DisposalUnitSearchModal from './DisposalUnitSearchModal';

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

const LINE_COLUMNS = [
  { key: 'assetName', label: 'Asset Name' },
  { key: 'assetCode', label: 'Asset Code', optional: true },
  { key: 'location', label: 'Location', optional: true },
  {
    key: 'writtenDownValue',
    label: 'Book Value',
    optional: true,
    className: 'text-end',
    format: amountFormatter
  }
];

const cellText = (column, unit, fallbackAssetName) => {
  const value =
    column.key === 'assetName'
      ? unit?.assetName || fallbackAssetName
      : unit?.[column.key];
  if (!unit || !hasValue(value)) return '';
  return column.format ? column.format(value) : value;
};

let pendingLineSeq = 0;
const newPendingKey = () => `pending-${++pendingLineSeq}`;

const DisposalUnitLines = ({
  units = [],
  value = [],
  onChange,
  disabled = false,
  isLoading = false,
  fallbackAssetName = '',
  error
}) => {
  const selected = useMemo(() => value ?? [], [value]);
  const [pendingKeys, setPendingKeys] = useState([]);
  const [focusKey, setFocusKey] = useState(null);
  // const [scan, setScan] = useState('');
  const [searchFor, setSearchFor] = useState(null);
  // const scanRef = useRef(null);

  const available = useMemo(
    () => units.filter((unit) => !selected.some((s) => isSameUnit(s, unit))),
    [units, selected]
  );

  const columns = unitColumnsWithData(LINE_COLUMNS, selected);

  const lines = [
    ...selected.map((unit) => ({ key: String(unit.value), unit })),
    ...pendingKeys.map((key) => ({ key, unit: null }))
  ];

  const addUnits = (picked, targetKey) => {
    const fresh = picked.filter(
      (unit) => !selected.some((s) => isSameUnit(s, unit))
    );
    if (!fresh.length) return;
    const isPendingTarget = pendingKeys.includes(targetKey);
    const replaceIndex = selected.findIndex(
      (unit) => String(unit.value) === targetKey
    );
    if (replaceIndex >= 0) {
      const next = [...selected];
      next.splice(replaceIndex, 1, ...fresh);
      onChange(next);
    } else {
      onChange([...selected, ...fresh]);
    }
    if (isPendingTarget) {
      setPendingKeys((keys) => keys.filter((key) => key !== targetKey));
    }
  };

  const removeLine = (key) => {
    if (pendingKeys.includes(key)) {
      setPendingKeys((keys) => keys.filter((item) => item !== key));
      return;
    }
    onChange(selected.filter((unit) => String(unit.value) !== key));
  };

  const addLine = () => {
    const key = newPendingKey();
    setPendingKeys((keys) => [...keys, key]);
    setFocusKey(key);
  };

  // const handleScan = () => {
  //   const code = scan.trim();
  //   if (!code) return;
  //   const unit = findUnitByScan(units, code);
  //   if (!unit) {
  //     notifyError(`No disposable asset found for "${code}"`);
  //   } else if (selected.some((s) => isSameUnit(s, unit))) {
  //     notifyWarning(`${unit.unitCode} is already in the list`);
  //   } else {
  //     onChange([...selected, unit]);
  //     notifySuccess(`Added ${unit.unitCode}`);
  //   }
  //   setScan('');
  //   scanRef.current?.focus();
  // };

  const blockImplicitSubmit = (event) => {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
      event.preventDefault();
    }
  };

  const availableLabel = disabled
    ? 'Select an asset registration first'
    : isLoading
      ? 'Loading assets…'
      : `${available.length} available`;

  return (
    <div onKeyDown={blockImplicitSubmit}>
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-2">
        {/*
        <div
          className="input-group input-group-sm"
          style={{ maxWidth: '22rem' }}>
          <span className="input-group-text">
            <BsUpcScan />
          </span>
          <input
            ref={scanRef}
            className="form-control"
            value={scan}
            disabled={disabled || isLoading}
            onChange={(event) => setScan(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && handleScan()}
            placeholder="Scan asset barcode / serial and press Enter…"
            data-testid="disposal-unit-scan"
          />
        </div>
        */}
        <div className="d-flex align-items-center gap-2">
          <span className="fw-semibold">
            Selected for Disposal ({selected.length})
          </span>
          <small className="text-muted">{availableLabel}</small>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered align-middle mb-0">
          <thead className="thead-primary">
            <tr>
              <th style={{ width: '28%' }}>Asset Code / Serial</th>
              {columns.map((column) => (
                <th key={column.key} className={column.className}>
                  {column.label}
                </th>
              ))}
              <th className="text-center" style={{ width: '4.5rem' }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map(({ key, unit }) => (
              <tr key={key} data-testid="disposal-unit-line">
                <td className="py-1">
                  <Select
                    classNamePrefix="select"
                    styles={LINE_SELECT_STYLES}
                    components={SELECT_COMPONENTS}
                    value={unit}
                    options={unit ? [unit, ...available] : available}
                    getOptionValue={(option) => String(option.value)}
                    getOptionLabel={(option) => option.unitCode}
                    formatOptionLabel={formatUnitOption}
                    filterOption={(option, input) =>
                      unitMatchesSearch(option.data, input)
                    }
                    onChange={(option) => option && addUnits([option], key)}
                    onSearchMore={(input) =>
                      setSearchFor({ key, search: input })
                    }
                    autoFocus={focusKey === key}
                    openMenuOnFocus={!unit}
                    isDisabled={disabled}
                    isLoading={isLoading}
                    placeholder="Search code or serial…"
                    noOptionsMessage={() => 'No matching asset'}
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                  />
                </td>
                {columns.map((column) => (
                  <td key={column.key} className={column.className}>
                    {cellText(column, unit, fallbackAssetName)}
                  </td>
                ))}
                <td className="text-center">
                  <Button
                    variant="danger"
                    size="sm"
                    title="Remove"
                    aria-label="Remove line"
                    onClick={() => removeLine(key)}>
                    <MdDelete size={16} />
                  </Button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan={columns.length + 2} className="py-2">
                <Button
                  variant="link"
                  className="p-0 fw-semibold text-decoration-none"
                  disabled={disabled}
                  onClick={addLine}
                  data-testid="disposal-unit-add">
                  + Add a line
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {error && <div className="text-danger small mt-1">{error}</div>}

      <DisposalUnitSearchModal
        show={Boolean(searchFor)}
        units={available}
        initialSearch={searchFor?.search}
        onClose={() => setSearchFor(null)}
        onSelect={(picked) => {
          addUnits(picked, searchFor?.key);
          setSearchFor(null);
        }}
      />
    </div>
  );
};

export default DisposalUnitLines;
