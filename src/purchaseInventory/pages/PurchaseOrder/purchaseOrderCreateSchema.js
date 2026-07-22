import * as yup from 'yup';

const purchaseOrderCreateSchema = yup
  .object({
    supplierId: yup.string().trim().required('Vendor Name is required'),
    placeOfDeliveryId: yup
      .string()
      .trim()
      .required('Place of Delivery is required'),
    dateOrdered: yup
      .mixed()
      .nullable()
      .test(
        'required',
        'Date Ordered is required',
        (value) => value !== null && value !== undefined && value !== ''
      )
  })
  .required();

export default purchaseOrderCreateSchema;
