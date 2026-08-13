import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

const stockIssueCreateSchema = yup
  .object({
    // No `miNo` rule — backend-generated, so there is no input to validate.
    issueDate: yup
      .mixed()
      .nullable()
      .test('required', 'Issue Date is required', isFilled),

    againstMrId: yup.string().trim().required('Against MR is required'),

    fromWarehouseId: yup
      .string()
      .trim()
      .required('From Warehouse is required'),

    issuedBy: yup
      .string()
      .trim()
      .max(100, 'Issued By cannot exceed 100 characters'),

    receivedBy: yup
      .string()
      .trim()
      .max(100, 'Received By cannot exceed 100 characters'),

    aircraftReg: yup
      .string()
      .trim()
      .max(50, 'Aircraft Reg cannot exceed 50 characters'),

    workOrderNo: yup
      .string()
      .trim()
      .max(50, 'Work Order No cannot exceed 50 characters'),

    remarks: yup.string().trim().max(255, 'Remarks cannot exceed 255 characters'),

    notes: yup.string().trim().max(500, 'Notes cannot exceed 500 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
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
