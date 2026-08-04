import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

const stockRequisitionCreateSchema = yup
  .object({
    mrNo: yup
      .string()
      .trim()
      .max(50, 'MR No cannot exceed 50 characters')
      .required('MR No is required'),

    mrDate: yup
      .mixed()
      .nullable()
      .test('required', 'MR Date is required', isFilled),

    issuingWarehouseId: yup
      .string()
      .trim()
      .required('Issuing Warehouse is required'),

    departmentId: yup.string().trim().required('Department is required'),

    // The dropdown stores a raw int, so `mixed` + a presence test rather than
    // `number().required()` — an empty selection is `''`, which trips typeError.
    priority: yup
      .mixed()
      .nullable()
      .test('required', 'Priority is required', isFilled),

    requestedBy: yup
      .string()
      .trim()
      .max(100, 'Requested By cannot exceed 100 characters'),

    purpose: yup.string().trim().max(255, 'Purpose cannot exceed 255 characters'),

    remarks: yup.string().trim().max(255, 'Remarks cannot exceed 255 characters'),

    notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
          requestedQty: yup
            .number()
            .typeError('Requested Qty must be a number')
            .moreThan(0, 'Requested Qty must be greater than 0')
            .required('Requested Qty is required')
        })
      )
      .min(1, 'At least one item is required')
  })
  .required();

export default stockRequisitionCreateSchema;
