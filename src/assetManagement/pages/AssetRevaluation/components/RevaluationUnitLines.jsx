// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdDelete } from 'react-icons/md';

// --- @assetManagement module ---
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import DisposalUnitSearchModal from '../../AssetDisposal/components/DisposalUnitSearchModal';
import UnitLinePicker from '../../AssetDisposal/components/UnitLinePicker';
import {
  buildUnitRow,
  formatAmountOrDash,
  isSameEnum,
  signedChange,
  toAmountOrNull,
  unitOptionOf,
  updatedValueOf
} from '../AssetRevaluation.config';

const INCREASE_COLOR = '#1f9d63';
const DECREASE_COLOR = '#e04552';

export const changeColor = (amount) => {
  if (amount > 0) return INCREASE_COLOR;
  if (amount < 0) return DECREASE_COLOR;
  return undefined;
};

export const formatSigned = (amount) => {
  const sign = amount > 0 ? '+' : amount < 0 ? '−' : '';
  return `${sign}${amountFormatter(Math.abs(amount))}`;
};

const isRowOf = (row, option) =>
  String(row?.assetRegistrationDetailId) === String(option?.value);

const DATA_COLUMN_COUNT = 7;
const DATA_COLUMN_MIN_WIDTH = 10;
const ACTION_COLUMN_WIDTH = 4.5;

const TABLE_STYLE = {
  tableLayout: 'fixed',
  minWidth: `${DATA_COLUMN_COUNT * DATA_COLUMN_MIN_WIDTH + ACTION_COLUMN_WIDTH}rem`
};

let pendingLineSeq = 0;
const newPendingKey = () => `pending-${++pendingLineSeq}`;

const RevaluationUnitLines = ({
  control,
  errors,
  fieldArray,
  units = [],
  unitOptions = [],
  typeOptions = [],
  basisOptions = [],
  enums,
  onTypeChange,
  disabled = false,
  isLoading = false,
  fallbackAssetName = '',
  error
}) => {
  const { fields, append, insert, update, remove } = fieldArray;
  const [pendingKeys, setPendingKeys] = useState([]);
  const [focusKey, setFocusKey] = useState(null);
  const [searchFor, setSearchFor] = useState(null);

  const available = useMemo(
    () =>
      unitOptions.filter(
        (option) => !units.some((row) => isRowOf(row, option))
      ),
    [unitOptions, units]
  );

  const addUnits = (picked, target) => {
    const rows = picked
      .filter((option) => !units.some((row) => isRowOf(row, option)))
      .map(buildUnitRow);
    if (!rows.length) return;
    if (typeof target === 'number') {
      update(target, rows[0]);
      if (rows.length > 1) insert(target + 1, rows.slice(1));
      return;
    }
    append(rows, { shouldFocus: false });
    setPendingKeys((keys) => keys.filter((key) => key !== target));
  };

  const addLine = () => {
    const key = newPendingKey();
    setPendingKeys((keys) => [...keys, key]);
    setFocusKey(key);
  };

  const blockImplicitSubmit = (event) => {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
      event.preventDefault();
    }
  };

  const totals = units.reduce(
    (sum, row) => {
      const previous = toAmountOrNull(row?.previousValue) ?? 0;
      const change = signedChange(row, enums);
      return {
        previous: sum.previous + previous,
        change: sum.change + change,
        updated: sum.updated + previous + change
      };
    },
    { previous: 0, change: 0, updated: 0 }
  );

  const availableLabel = disabled
    ? 'Select an asset registration first'
    : isLoading
      ? 'Loading assets…'
      : `${available.length} available`;

  const inputProps = {
    control,
    errors,
    nestedData: true,
    noBottomMargin: true
  };

  const renderUnitCells = (row, index) => {
    const isUnderPrice = isSameEnum(
      row?.revaluationType,
      enums.underPriceValue
    );
    const isOverPrice = isSameEnum(row?.revaluationType, enums.overPriceValue);
    const change = signedChange(row, enums);
    return (
      <>
        <td>{row?.assetName || fallbackAssetName}</td>
        <td className="text-end text-nowrap">
          {formatAmountOrDash(row?.previousValue)}
        </td>
        <td>
          <CommonInputFields
            {...inputProps}
            type="searchableDropdown"
            name={`units.${index}.revaluationType`}
            options={typeOptions}
            labelKey="name"
            valueKey="value"
            isClearable
            placeholder="Select Type"
            onChangeHandler={onTypeChange(index)}
          />
        </td>
        <td>
          <CommonInputFields
            {...inputProps}
            type="searchableDropdown"
            name={`units.${index}.valuationBasis`}
            options={basisOptions}
            labelKey="name"
            valueKey="value"
            readOnly={!isOverPrice}
            isClearable={isOverPrice}
            placeholder={
              isUnderPrice || isOverPrice ? 'Select Basis' : 'Select type first'
            }
          />
        </td>
        <td>
          <div className="d-flex align-items-start gap-2">
            <span
              className="fw-bold pt-2 text-center"
              style={{ width: '0.75rem', color: changeColor(change) }}>
              {isUnderPrice ? '−' : isOverPrice ? '+' : ''}
            </span>
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <CommonInputFields
                {...inputProps}
                type="text"
                name={`units.${index}.revaluationAmount`}
                placeholder="0.00"
                style={{ textAlign: 'right' }}
                onChangeCustom={formatAmountInput}
              />
            </div>
          </div>
        </td>
        <td
          className="text-end fw-semibold text-nowrap"
          style={{ color: changeColor(change) }}>
          {formatAmountOrDash(updatedValueOf(row, enums))}
        </td>
      </>
    );
  };

  const deleteButton = (onClick) => (
    <td className="text-center">
      <Button
        variant="danger"
        size="sm"
        title="Remove"
        aria-label="Remove line"
        onClick={onClick}>
        <MdDelete size={16} />
      </Button>
    </td>
  );

  return (
    <div onKeyDown={blockImplicitSubmit}>
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-2">
        <div className="d-flex align-items-center gap-2">
          <span className="fw-semibold">
            Selected for Revaluation ({units.length})
          </span>
          <small className="text-muted">{availableLabel}</small>
        </div>
        {units.length > 0 && (
          <div className="d-flex align-items-center gap-2 small">
            <span className="text-muted">Net change</span>
            <span
              className="fw-bold"
              style={{ color: changeColor(totals.change) }}>
              {formatSigned(totals.change)}
            </span>
          </div>
        )}
      </div>

      <div className="table-responsive">
        <table
          className="table table-bordered align-middle mb-0"
          style={TABLE_STYLE}>
          <thead className="thead-primary">
            <tr>
              <th>Asset Code / Serial</th>
              <th>Asset Name</th>
              <th className="text-end">Book Value</th>
              <th>Valuation Type</th>
              <th>Basis</th>
              <th>Added / Decline</th>
              <th className="text-end">Updated Value</th>
              <th
                className="text-center"
                style={{ width: `${ACTION_COLUMN_WIDTH}rem` }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => {
              const row = units[index] ?? field;
              const option = unitOptionOf(row, unitOptions);
              return (
                <tr key={field.id} data-testid="revaluation-unit-line">
                  <td className="py-1">
                    <UnitLinePicker
                      value={option}
                      options={[option, ...available]}
                      onChange={(picked) => addUnits([picked], index)}
                      onSearchMore={(input) =>
                        setSearchFor({ target: index, search: input })
                      }
                      isDisabled={disabled}
                      isLoading={isLoading}
                    />
                  </td>
                  {renderUnitCells(row, index)}
                  {deleteButton(() => remove(index))}
                </tr>
              );
            })}
            {pendingKeys.map((key) => (
              <tr key={key} data-testid="revaluation-unit-line">
                <td className="py-1">
                  <UnitLinePicker
                    value={null}
                    options={available}
                    onChange={(picked) => addUnits([picked], key)}
                    onSearchMore={(input) =>
                      setSearchFor({ target: key, search: input })
                    }
                    autoFocus={focusKey === key}
                    isDisabled={disabled}
                    isLoading={isLoading}
                  />
                </td>
                <td colSpan={6} className="text-muted small">
                  Pick an asset to set its revaluation
                </td>
                {deleteButton(() =>
                  setPendingKeys((keys) => keys.filter((item) => item !== key))
                )}
              </tr>
            ))}
            <tr>
              <td colSpan={8} className="py-2">
                <Button
                  variant="link"
                  className="p-0 fw-semibold text-decoration-none"
                  disabled={disabled}
                  onClick={addLine}
                  data-testid="revaluation-unit-add">
                  + Add a line
                </Button>
              </td>
            </tr>
          </tbody>
          {units.length > 0 && (
            <tfoot>
              <tr
                className="fw-semibold"
                style={{ background: 'var(--table-row-muted-bg)' }}>
                <td colSpan={2}>Total</td>
                <td className="text-end text-nowrap">
                  {amountFormatter(totals.previous)}
                </td>
                <td colSpan={2} />
                <td
                  className="text-end text-nowrap"
                  style={{ color: changeColor(totals.change) }}>
                  {formatSigned(totals.change)}
                </td>
                <td className="text-end text-nowrap">
                  {amountFormatter(totals.updated)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {error && <div className="text-danger small mt-1">{error}</div>}

      <DisposalUnitSearchModal
        show={Boolean(searchFor)}
        units={available}
        initialSearch={searchFor?.search}
        onClose={() => setSearchFor(null)}
        onSelect={(picked) => {
          addUnits(picked, searchFor?.target);
          setSearchFor(null);
        }}
      />
    </div>
  );
};

export default RevaluationUnitLines;
