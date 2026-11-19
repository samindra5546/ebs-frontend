import * as yup from 'yup';

const rfqCreateSchema = yup.object({
  subject: yup.string().trim().required('Subject is required'),
  currencyId: yup.string().trim().required('Currency is required'),
  supplierIds: yup
    .array()
    .min(1, 'Select at least one vendor')
    .required('Vendor is required'),
  orderingDate: yup
    .date()
    .typeError('Ordering Date is required')
    .required('Ordering Date is required'),
  deliveryDate: yup
    .date()
    .typeError('Delivery Date is required')
    .required('Delivery Date is required'),
  submissionDeadline: yup
    .date()
    .typeError('Submission Deadline is required')
    .required('Submission Deadline is required'),
  deliveryWarehouseId: yup
    .string()
    .trim()
    .required('Delivery Location is required'),
  items: yup
    .array()
    .of(
      yup.object({
        productId: yup
          .string()
          .trim()
          .required('Select a product from the list'),
        // Unit and UOM are the same thing: the unit name is what the user sees
        // and is required; the UOM id is looked up from it when submitting.
        unit: yup.string().trim().required('Unit is required'),
        unitPrice: yup
          .number()
          .transform((value, original) => (original === '' ? NaN : value))
          .typeError('Est. Unit Price is required')
          .required('Est. Unit Price is required'),
        quantity: yup
          .number()
          .typeError('Quantity is required')
          .min(1, 'Quantity must be at least 1')
          .required('Quantity is required')
      })
    )
    .min(1, 'Add at least one item')
});

export default rfqCreateSchema;
