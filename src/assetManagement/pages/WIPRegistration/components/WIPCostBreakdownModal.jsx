// --- third-party packages ---
import React, { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { BsPlusLg } from 'react-icons/bs';
import { MdDeleteOutline } from 'react-icons/md';

// --- @assetManagement module ---
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import {
  buildBreakdownLine,
  formatAmount,
  sumBreakdowns
} from '../WIPRegistration.config';
import { costBreakdownSchema } from '../wipRegistrationSchema';

const WIPCostBreakdownModal = ({
  show,
  onClose,
  onSave,
  wipLabel = '',
  initialLines = [],
  supplierOptions = [],
  supplierLoading = false,
  supplierPlaceholder = 'Search supplier',
  supplierReadOnly = false,
  currencyCode = ''
}) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(costBreakdownSchema),
    defaultValues: { lines: [buildBreakdownLine()] }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });
  const lines = useWatch({ control, name: 'lines' });

  useEffect(() => {
    if (!show) return;
    reset({
      lines: initialLines?.length
        ? initialLines.map((line) => ({ ...line }))
        : [buildBreakdownLine()]
    });
  }, [show]);

  const onSubmit = (data) => {
    onSave(data.lines);
  };

  const total = sumBreakdowns(lines);
  const amountLabel = currencyCode ? `Amount (${currencyCode})` : 'Amount';

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="lg"
      showCloseButton
      title={
        <span>
          Cost Breakdown
          {wipLabel && (
            <small className="text-muted fw-normal ms-2">{wipLabel}</small>
          )}
        </span>
      }>
      <form onSubmit={handleSubmit(onSubmit)}>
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
                      name={`lines.${index}.costDescription`}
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
                      name={`lines.${index}.supplierId`}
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
                      name={`lines.${index}.amount`}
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
            <span className="text-muted me-2">Total</span>
            <span className="fw-bold">{formatAmount(total)}</span>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="success">
            Save Breakdown
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default WIPCostBreakdownModal;
