import * as yup from 'yup';

const purchaseOrderCreateSchema = yup
  .object({
    supplierId: yup.string().trim().required('Vendor Name is required'),
    placeOfDeliveryId: yup
      .string()
      .trim()
      .required('Place of Delivery is required'),
    currencyId: yup.string().trim().required('Currency is required'),
    dateOrdered: yup
      .mixed()
      .nullable()
      .test(
        'required',
        'Date Ordered is required',
        (value) => value !== null && value !== undefined && value !== ''
      ),
    remarks: yup
      .string()
      .trim()
      .max(255, 'Remarks cannot exceed 255 characters')
  })
  .required();

export default purchaseOrderCreateSchema;
