// --- third-party packages ---
import * as yup from 'yup';

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const WIP_TYPES = [1, 2];

const isNewWip = (ctx) => !ctx.parent?.wipRegistrationId;

const wipSchema = yup.object({
  wipName: yup
    .string()
    .nullable()
    .trim()
    .test('required-for-new', 'WIP Name is required', function (value) {
      return !isNewWip(this) || !isEmpty(value);
    }),
  serialOrModelNo: yup.string().nullable().trim(),
  wipType: yup
    .mixed()
    .test('required', 'WIP Type is required', (value) => !isEmpty(value))
    .test('enum', 'WIP Type must be Tangible or Intangible', (value) =>
      isEmpty(value) ? true : WIP_TYPES.includes(Number(value))
    ),
  startDate: yup
    .mixed()
    .nullable()
    .test('valid-date', 'Start Date is invalid', (value) =>
      value ? !Number.isNaN(new Date(value).getTime()) : true
    ),
  breakdowns: yup
    .array()
    .min(1, 'Add at least one cost line')
    .required('Add at least one cost line')
});

export const wipRegistrationSchema = yup
  .object({
    assetGroupId: yup.string().nullable().required('Asset Group is required'),
    wips: yup
      .array()
      .of(wipSchema)
      .min(1, 'Select an existing WIP or add a new one'),
    remarks: yup
      .string()
      .nullable()
      .trim()
      .max(1000, 'Remarks must be at most 1000 characters')
  })
  .required();

const breakdownLineSchema = yup.object({
  costDescription: yup
    .string()
    .trim()
    .required('Cost Description is required')
    .max(1000, 'Cost Description must be at most 1000 characters'),
  supplierId: yup.string().nullable().required('Supplier is required'),
  amount: yup
    .mixed()
    .test('required', 'Amount is required', (value) => !isEmpty(value))
    .test('number', 'Amount must be a number', (value) =>
      isEmpty(value) ? true : !Number.isNaN(Number(value))
    )
    .test('positive', 'Amount must be greater than 0', (value) =>
      isEmpty(value) || Number.isNaN(Number(value)) ? true : Number(value) > 0
    )
});

export const costBreakdownSchema = yup
  .object({
    lines: yup
      .array()
      .of(breakdownLineSchema)
      .min(1, 'Add at least one cost line')
  })
  .required();

export const wipUpdateSchema = costBreakdownSchema.shape({
  remarks: yup
    .string()
    .nullable()
    .trim()
    .max(1000, 'Remarks must be at most 1000 characters')
});
