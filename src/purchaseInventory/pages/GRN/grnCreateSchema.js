import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

const grnCreateSchema = yup
  .object({
    // No `mrrNo` rule — backend-generated, so there is no input to validate.
    receiveDate: yup
      .mixed()
      .nullable()
      .test('required', 'Receive Date is required', isFilled),

    lpoId: yup.string().trim().required('PO is required'),

    vendorId: yup.string().trim().required('Vendor is required'),

    receivingWarehouseId: yup
      .string()
      .trim()
      .required('Receiving Warehouse is required'),

    receivedBy: yup.string().trim().required('Received By is required'),

    vendorInvoiceNo: yup
      .string()
      .trim()
      .max(50, 'Vendor Invoice No cannot exceed 50 characters'),

    challanNo: yup
      .string()
      .trim()
      .max(50, 'Challan No cannot exceed 50 characters'),

    remarks: yup
      .string()
      .trim()
      .max(255, 'Remarks cannot exceed 255 characters'),

    notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
          receivedQty: yup
            .number()
            .typeError('Received Qty must be a number')
            .required('Received Qty is required')
            .min(1, 'Received Qty must be at least 1')
            // Cannot receive more than what was ordered on the LPO.
            .test(
              'not-above-ordered',
              'Received Qty cannot exceed Ordered Qty',
              (value, context) =>
                !isFilled(value) ||
                Number(value) <= Number(context.parent?.orderedQty ?? 0)
            ),
          acceptedQty: yup
            .number()
            .typeError('Accepted Qty must be a number')
            .required('Accepted Qty is required')
            .min(1, 'Accepted Qty must be at least 1')
            // Checked against Ordered Qty only — never against Received Qty.
            .test(
              'not-above-ordered',
              'Accepted Qty cannot exceed Ordered Qty',
              (value, context) =>
                !isFilled(value) ||
                Number(value) <= Number(context.parent?.orderedQty ?? 0)
            )
        })
      )
      .min(1, 'At least one item is required')
  })
  .required();

export default grnCreateSchema;
