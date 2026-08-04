import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

const grnCreateSchema = yup
  .object({
    mrrNo: yup
      .string()
      .trim()
      .max(50, 'MRR No cannot exceed 50 characters')
      .required('MRR No is required'),

    receiveDate: yup
      .mixed()
      .nullable()
      .test('required', 'Receive Date is required', isFilled),

    vendorId: yup.string().trim().required('Vendor is required'),

    receivingWarehouseId: yup
      .string()
      .trim()
      .required('Receiving Warehouse is required'),

    vendorInvoiceNo: yup
      .string()
      .trim()
      .max(50, 'Vendor Invoice No cannot exceed 50 characters'),

    challanNo: yup
      .string()
      .trim()
      .max(50, 'Challan No cannot exceed 50 characters'),

    remarks: yup.string().trim().max(255, 'Remarks cannot exceed 255 characters'),

    notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
          receivedQty: yup
            .number()
            .typeError('Received Qty must be a number')
            .moreThan(0, 'Received Qty must be greater than 0')
            .required('Received Qty is required'),
          acceptedQty: yup
            .number()
            .typeError('Accepted Qty must be a number')
            .min(0, 'Accepted Qty cannot be negative')
            // Accepting more than was received is never valid.
            .test(
              'not-above-received',
              'Accepted Qty cannot exceed Received Qty',
              (value, context) =>
                !isFilled(value) ||
                Number(value) <= Number(context.parent?.receivedQty ?? 0)
            )
        })
      )
      .min(1, 'At least one item is required')
  })
  .required();

export default grnCreateSchema;
