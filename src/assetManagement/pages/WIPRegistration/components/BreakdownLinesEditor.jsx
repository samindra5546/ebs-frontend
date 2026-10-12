// --- third-party packages ---
import React from 'react';
import { BsPlusLg } from 'react-icons/bs';
import { MdDeleteOutline } from 'react-icons/md';

// --- @assetManagement module ---
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- local ---
import {
  buildBreakdownLine,
  formatAmount,
  sumBreakdowns
} from '../WIPRegistration.config';

const BreakdownLinesEditor = ({
  control,
  errors,
  fields,
  append,
  remove,
  lines = [],
  name = 'lines',
  supplierOptions = [],
  supplierLoading = false,
  supplierPlaceholder = 'Search supplier',
  supplierReadOnly = false,
  currencyCode = '',
  totalLabel = 'Total'
}) => {
  const amountLabel = currencyCode ? `Amount (${currencyCode})` : 'Amount';

  return (
    <>
      <div className="table-responsive">
        <table className="table table-sm align-middle mb-2">
          <thead>
            <tr>
              <th style={{ width: '2.5rem' }}>#</th>
              <th>
                Cost Description <span className="text-danger">*</span>
              </th>
              <th style={{ width: '32%' }}>
                Supplier <span className="text-danger">*</span>
              </th>
              <th style={{ width: '20%' }} className="text-end">
                {amountLabel} <span className="text-danger">*</span>
              </th>
              <th style={{ width: '3rem' }} />
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={field.id}>
                <td className="text-muted pt-3 align-top">{index + 1}</td>
                <td className="align-top">
                  <CommonInputFields
                    control={control}
                    errors={errors}
                    nestedData
                    noBottomMargin
                    type="text"
                    name={`${name}.${index}.costDescription`}
                    placeholder="e.g. Piling, Cement, Electrical work"
                    maxLength={1000}
                  />
                </td>
                <td className="align-top">
                  <CommonInputFields
                    control={control}
                    errors={errors}
                    nestedData
                    noBottomMargin
                    type="searchableDropdown"
                    name={`${name}.${index}.supplierId`}
                    options={supplierOptions}
                    labelKey="displayLabel"
                    valueKey="id"
                    isLoading={supplierLoading}
                    readOnly={supplierReadOnly}
                    isClearable
                    placeholder={supplierPlaceholder}
                    optionMaxWidth="100%"
                  />
                </td>
                <td className="align-top">
                  <CommonInputFields
                    control={control}
                    errors={errors}
                    nestedData
                    noBottomMargin
                    type="text"
                    name={`${name}.${index}.amount`}
                    placeholder="0.00"
                    style={{ textAlign: 'right' }}
                    onChangeCustom={formatAmountInput}
                  />
                </td>
                <td className="text-center align-top pt-2">
                  <button
                    type="button"
                    className="btn btn-danger btn-xs sharp"
                    title="Remove line"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}>
                    <MdDeleteOutline size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className="d-flex justify-content-between align-items-center rounded px-3 py-2"
        style={{ background: 'var(--table-row-muted-bg)' }}>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-2"
          onClick={() => append(buildBreakdownLine())}>
          <BsPlusLg size={14} /> Add Line
        </button>
        <div>
          <span className="text-muted me-2">{totalLabel}</span>
          <span className="fw-bold">{formatAmount(sumBreakdowns(lines))}</span>
        </div>
      </div>
    </>
  );
};

export default BreakdownLinesEditor;
