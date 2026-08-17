import * as yup from 'yup';

const isFilled = (value) =>
  value !== '' && value !== null && value !== undefined;

// Adjustment Type dropdown value — see the AdjustmentTypeDropdown response.
const ADJUSTMENT_TYPE_INCREASE = 1;

const stockAdjustmentCreateSchema = yup
  .object({
    adjustmentDate: yup
      .mixed()
      .nullable()
      .test('required', 'Adjustment Date is required', isFilled),

    reason: yup.string().trim().max(255, 'Reason cannot exceed 255 characters'),

    remarks: yup.string().trim().max(255, 'Remarks cannot exceed 255 characters'),

    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required'),
          warehouseId: yup.string().trim().required('Warehouse is required'),
          adjustmentType: yup
            .number()
            .typeError('Adjustment Type is required')
            .required('Adjustment Type is required'),
          quantity: yup
            .number()
            .typeError('Quantity must be a number')
            .required('Quantity is required')
            .min(1, 'Quantity must be at least 1'),
          unitCost: yup
            .number()
            .typeError('Unit Cost must be a number')
            .min(0, 'Unit Cost cannot be negative')
            // Only meaningful for Increase — a Decrease has its field
            // disabled entirely (see stockAdjustmentSetup.constants.jsx).
            .test(
              'required-for-increase',
              'Unit Cost must be greater than 0',
              (value, context) =>
                Number(context.parent?.adjustmentType) !==
                  ADJUSTMENT_TYPE_INCREASE || Number(value) > 0
            ),
          remarks: yup
            .string()
            .trim()
            .max(255, 'Remarks cannot exceed 255 characters')
        })
      )
      .min(1, 'At least one item is required')
  })
  .required();

export default stockAdjustmentCreateSchema;
