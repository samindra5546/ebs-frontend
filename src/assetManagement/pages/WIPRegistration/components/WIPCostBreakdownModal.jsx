// --- third-party packages ---
import React, { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import { buildBreakdownLine } from '../WIPRegistration.config';
import { costBreakdownSchema } from '../wipRegistrationSchema';
import BreakdownLinesEditor from './BreakdownLinesEditor';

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
        <BreakdownLinesEditor
          control={control}
          errors={errors}
          fields={fields}
          append={append}
          remove={remove}
          lines={lines}
          supplierOptions={supplierOptions}
          supplierLoading={supplierLoading}
          supplierPlaceholder={supplierPlaceholder}
          supplierReadOnly={supplierReadOnly}
          currencyCode={currencyCode}
        />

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
