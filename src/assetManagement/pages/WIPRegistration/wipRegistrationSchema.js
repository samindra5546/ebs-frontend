// --- third-party packages ---
import * as yup from 'yup';

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const isNewWip = (ctx) => !ctx.parent?.wipRegistrationId;

const transDateSchema = yup
  .mixed()
  .nullable()
  .test(
    'required',
    'Transaction Date is required',
    (value) => Boolean(value) && !Number.isNaN(new Date(value).getTime())
  );

const wipSchema = yup.object({
  wipName: yup
    .string()
    .nullable()
    .trim()
    .test('required-for-new', 'WIP Name is required', function (value) {
      return !isNewWip(this) || !isEmpty(value);
    }),
  serialOrModelNo: yup.string().nullable().trim(),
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
    transDate: transDateSchema,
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
  transDate: transDateSchema,
  remarks: yup
    .string()
    .nullable()
    .trim()
    .max(1000, 'Remarks must be at most 1000 characters')
});

const emptyToUndefined = (value, originalValue) =>
  isEmpty(originalValue) ? undefined : value;

const toDateOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const dayValue = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const requiredDate = (label) =>
  yup
    .mixed()
    .nullable()
    .test('required', `${label} is required`, (value) => !!toDateOrNull(value));

export const wipToAssetSchema = yup
  .object({
    assetName: yup.string().trim().required('Asset Name is required'),
    totalAssetUnit: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Number of Asset must be a number')
      .required('Number of Asset is required')
      .integer('Number of Asset must be a whole number')
      .min(1, 'Number of Asset must be at least 1'),
    usefulLife: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Useful Life must be a number')
      .required('Useful Life is required')
      .integer('Useful Life must be a whole number')
      .moreThan(0, 'Useful Life must be greater than 0'),
    salvageValue: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Salvage Value / Per Asset must be a number')
      .required('Salvage Value / Per Asset is required')
      .min(0, 'Salvage Value / Per Asset cannot be negative'),
    dateOfAcquisition: requiredDate('Date of Acquisition'),
    depreciationStartDate: requiredDate('Depreciation Start Date').test(
      'not-before-acquisition',
      'Depreciation Start Date cannot be before the Date of Acquisition',
      function (value) {
        const start = toDateOrNull(value);
        const acquired = toDateOrNull(this.parent?.dateOfAcquisition);
        if (!start || !acquired) return true;
        return dayValue(start) >= dayValue(acquired);
      }
    )
  })
  .required();
