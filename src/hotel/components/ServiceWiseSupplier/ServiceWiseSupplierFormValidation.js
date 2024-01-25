import * as yup from 'yup';

export const schema = yup.object().shape({
  supplierId: yup.number().required('Supplier name is required'),
  remarks: yup.string().max(255, 'Remarks must be at most 255 characters')
});
