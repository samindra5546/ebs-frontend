// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
// import { BsUpcScan } from 'react-icons/bs';
import { MdDelete } from 'react-icons/md';

// --- @assetManagement module ---
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
// import { notifyError } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
// import { findUnitByScan } from '../../AssetDisposal/AssetDisposal.config';
import DisposalUnitSearchModal from '../../AssetDisposal/components/DisposalUnitSearchModal';
import UnitLinePicker from '../../AssetDisposal/components/UnitLinePicker';
import { buildUnitLine, lineTotal } from '../AssetMaintenance.config';

const isRowOf = (row, option) =>
  String(row?.assetRegistrationDetailId) === String(option?.value);

const unitOptionOf = (row, options = []) =>
  options.find((option) => isRowOf(row, option)) ?? {
    value: row?.assetRegistrationDetailId,
    unitCode: row?.unitCode,
    serialOrModelNo: row?.serialOrModelNo,
    assetName: row?.assetName
  };

const COLUMN_COUNT = 10;

let pendingLineSeq = 0;
const newPendingKey = () => `pending-${++pendingLineSeq}`;

const MaintenanceUnitLines = ({
  control,
  errors,
  fieldArray,
  units = [],
  unitOptions = [],
  isUpdate = false,
  costsRequired = false,
  disabled = false,
  isLoading = false,
  fallbackAssetName = '',
  error
}) => {
  const { fields, append, insert, update, remove } = fieldArray;
  const [pendingKeys, setPendingKeys] = useState([]);
  const [focusKey, setFocusKey] = useState(null);
  const [searchFor, setSearchFor] = useState(null);
  // const [scan, setScan] = useState('');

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
      .map(buildUnitLine);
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

  // const handleScan = (event) => {
  //   if (event.key !== 'Enter') return;
  //   event.preventDefault();
  //   const code = scan.trim();
  //   if (!code) return;
  //   const unit = findUnitByScan(unitOptions, code);
  //   if (!unit) {
  //     notifyError(`No asset found for "${code}"`);
  //   } else if (units.some((row) => isRowOf(row, unit))) {
  //     notifyError(`${unit.unitCode} is already in the list`);
  //   } else {
  //     addUnits([unit]);
  //   }
  //   setScan('');
  // };

  const blockImplicitSubmit = (event) => {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
      event.preventDefault();
    }
  };

  const totals = units.reduce(
    (sum, row) => ({
      estimated: sum.estimated + (Number(row?.estimatedCost) || 0),
      actual: sum.actual + (Number(row?.actualCost) || 0),
      spare: sum.spare + (Number(row?.sparePartsCost) || 0),
      total: sum.total + lineTotal(row, isUpdate)
    }),
    { estimated: 0, actual: 0, spare: 0, total: 0 }
  );

  const availableLabel = isUpdate
    ? 'Assets cannot be added after creation'
    : disabled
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

  const amountCell = (index, name, extra = {}) => (
    <td>
      <CommonInputFields
        {...inputProps}
        type="text"
        name={`units.${index}.${name}`}
        placeholder="0.00"
        style={{ textAlign: 'right' }}
        onChangeCustom={formatAmountInput}
        {...extra}
      />
    </td>
  );

  const renderUnitCells = (row, index) => (
    <>
      <td>{row?.assetName || fallbackAssetName || '-'}</td>
      <td>{row?.location || '-'}</td>
      <td>
        {row?.allocatedTo ? (
          <>
            <div>{row.allocatedTo}</div>
            {row?.employeeCode && (
              <small className="text-muted">{row.employeeCode}</small>
            )}
          </>
        ) : (
          <span className="text-muted">Not allocated</span>
        )}
      </td>
      <td className="text-center">
        {row?.isWarranty ? (
          <span className="badge badge-success">Yes</span>
        ) : (
          <span className="badge badge-secondary">No</span>
        )}
      </td>
      {amountCell(index, 'estimatedCost')}
      {amountCell(index, 'actualCost', { disabled: !costsRequired })}
      {amountCell(index, 'sparePartsCost', { disabled: !costsRequired })}
      <td className="text-end fw-semibold text-nowrap">
        {amountFormatter(lineTotal(row, isUpdate))}
      </td>
    </>
  );

  const actionCell = (onClick) => (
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
        {/* {!isUpdate && (
          <div
            className="d-flex align-items-center gap-2 border-bottom"
            style={{ width: '20rem', maxWidth: '100%' }}>
            <BsUpcScan className="text-primary flex-shrink-0" />
            <input
              value={scan}
              onChange={(event) => setScan(event.target.value)}
              onKeyDown={handleScan}
              disabled={disabled}
              placeholder="Scan asset barcode / serial and press Enter…"
              className="form-control border-0 shadow-none px-0"
              data-testid="maintenance-unit-scan"
            />
          </div>
        )} */}
        <div className="d-flex align-items-center gap-2 ms-auto">
          <span className="fw-semibold">Selected Assets ({units.length})</span>
          <small className="text-muted">{availableLabel}</small>
        </div>
      </div>

      <div className="table-responsive">
        <table
          className="table table-bordered align-middle mb-0"
          style={{ minWidth: '88rem' }}>
          <thead className="thead-primary">
            <tr>
              <th>Asset Code / Serial</th>
              <th style={{ width: '12rem' }}>Asset Name</th>
              <th style={{ width: '10rem' }}>Location</th>
              <th style={{ width: '11rem' }}>Allocated To</th>
              <th className="text-center" style={{ width: '6rem' }}>
                Warranty
              </th>
              <th className="text-end" style={{ width: '9rem' }}>
                Estimated Cost
              </th>
              <th className="text-end" style={{ width: '9rem' }}>
                Actual Cost
                {costsRequired && <span className="text-danger"> *</span>}
              </th>
              <th className="text-end" style={{ width: '9rem' }}>
                Spare Parts Cost
                {costsRequired && <span className="text-danger"> *</span>}
              </th>
              <th className="text-end" style={{ width: '8rem' }}>
                Total
              </th>
              <th className="text-center" style={{ width: '4.5rem' }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => {
              const row = units[index] ?? field;
              const option = unitOptionOf(row, unitOptions);
              return (
                <tr key={field.id} data-testid="maintenance-unit-line">
                  <td className="py-1">
                    {isUpdate ? (
                      <span className="fw-semibold">
                        {row?.unitCode || '-'}
                        {row?.serialOrModelNo && (
                          <span className="text-muted fw-normal ms-1">
                            ({row.serialOrModelNo})
                          </span>
                        )}
                      </span>
                    ) : (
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
                    )}
                  </td>
                  {renderUnitCells(row, index)}
                  {actionCell(() => remove(index))}
                </tr>
              );
            })}
            {pendingKeys.map((key) => (
              <tr key={key} data-testid="maintenance-unit-line">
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
                <td colSpan={COLUMN_COUNT - 2} className="text-muted small">
                  Pick an asset to set its maintenance cost
                </td>
                {actionCell(() =>
                  setPendingKeys((keys) => keys.filter((item) => item !== key))
                )}
              </tr>
            ))}
            {!isUpdate && (
              <tr>
                <td colSpan={COLUMN_COUNT} className="py-2">
                  <Button
                    variant="link"
                    className="p-0 fw-semibold text-decoration-none"
                    disabled={disabled}
                    onClick={addLine}
                    data-testid="maintenance-unit-add">
                    + Add a line
                  </Button>
                </td>
              </tr>
            )}
          </tbody>
          {units.length > 0 && (
            <tfoot>
              <tr
                className="fw-semibold"
                style={{ background: 'var(--table-row-muted-bg)' }}>
                <td colSpan={5}>Total</td>
                <td className="text-end text-nowrap">
                  {amountFormatter(totals.estimated)}
                </td>
                <td className="text-end text-nowrap">
                  {isUpdate ? amountFormatter(totals.actual) : '-'}
                </td>
                <td className="text-end text-nowrap">
                  {isUpdate ? amountFormatter(totals.spare) : '-'}
                </td>
                <td className="text-end text-nowrap">
                  {amountFormatter(totals.total)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {error && <div className="text-danger small mt-1">{error}</div>}

      {!isUpdate && (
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
      )}
    </div>
  );
};

export default MaintenanceUnitLines;
