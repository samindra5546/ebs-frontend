import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

const stockIssueCreateSchema = yup
  .object({
    // No `stockIssueNo` rule — backend-generated, so there is no input to validate.
    issueDate: yup
      .mixed()
      .nullable()
      .test('required', 'Issue Date is required', isFilled),

    // Optional - an issue can be raised without a material requisition.
    againstMrId: yup.string().trim().nullable(),

    fromWarehouseId: yup.string().trim().required('From Warehouse is required'),

    // Employee pickers: the id is validated here, the name is resolved on submit.
    issuedById: yup.string().trim().nullable(),

    receivedById: yup.string().trim().nullable(),

    aircraftReg: yup
      .string()
      .trim()
      .max(50, 'Aircraft Reg cannot exceed 50 characters'),

    workOrderNo: yup
      .string()
      .trim()
      .max(50, 'Work Order No cannot exceed 50 characters'),

    // Rich-text HTML, so a 255-character cap on the markup would reject short
    // formatted text. Length is left to the backend.
    remarks: yup.string().trim(),

    notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
          requestedQty: yup
            .number()
            .typeError('Requested Qty must be a number')
            .min(1, 'Requested Qty cannot be less than 1')
            .required('Requested Qty is required'),
          issuedQty: yup
            .number()
            .typeError('Issued Qty must be a number')
            .moreThan(0, 'Issued Qty must be greater than 0')
            .required('Issued Qty is required')
        })
      )
      .min(1, 'At least one item is required')
  })
  .required();

export default stockIssueCreateSchema;
