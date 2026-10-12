// --- third-party packages ---
import * as yup from 'yup';

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const isEnum = (value, enumValue) =>
  enumValue !== undefined &&
  !isEmpty(value) &&
  String(value) === String(enumValue);

const enums = (ctx) => ctx?.options?.context ?? {};

const unitSchema = yup.object({
  assetRegistrationDetailId: yup
    .mixed()
    .test('required', 'Asset is required', (value) => !isEmpty(value)),
  revaluationType: yup
    .mixed()
    .test(
      'required',
      'Revaluation Type is required',
      (value) => !isEmpty(value)
    ),
  valuationBasis: yup
    .mixed()
    .test('required', 'Basis is required', (value) => !isEmpty(value))
    .test(
      'under-price-basis',
      'Decrease Price can only be a Value Adjustment',
      function (value) {
        const { underPriceValue, valueAdjustmentValue } = enums(this);
        if (!isEnum(this.parent?.revaluationType, underPriceValue)) return true;
        if (valueAdjustmentValue === undefined || isEmpty(value)) return true;
        return String(value) === String(valueAdjustmentValue);
      }
    ),
  revaluationAmount: yup
    .mixed()
    .test('required', 'Amount is required', (value) => !isEmpty(value))
    .test('number', 'Amount must be a number', (value) =>
      isEmpty(value) ? true : !Number.isNaN(Number(value))
    )
    .test('positive', 'Amount must be greater than 0', (value) =>
      isEmpty(value) || Number.isNaN(Number(value)) ? true : Number(value) > 0
    )
    .test(
      'decline-limit',
      'Decline cannot exceed the book value',
      function (value) {
        const { underPriceValue } = enums(this);
        if (!isEnum(this.parent?.revaluationType, underPriceValue)) return true;
        const previous = this.parent?.previousValue;
        if (isEmpty(previous) || isEmpty(value)) return true;
        return Number(value) <= Number(previous);
      }
    )
});

const assetRevaluationSchema = yup
  .object({
    assetGroupId: yup.string().nullable().required('Asset Group is required'),
    assetRegistrationId: yup
      .string()
      .nullable()
      .required('Asset Registration is required'),
    assetRegistrationDetailIds: yup
      .array()
      .min(1, 'Select at least one Asset')
      .required('Select at least one Asset'),
    units: yup.array().of(unitSchema).min(1, 'Select at least one Asset'),
    revaluationDate: yup
      .mixed()
      .test('required', 'Revaluation Date is required', (value) => {
        if (!value) return false;
        return !Number.isNaN(new Date(value).getTime());
      }),
    supplierId: yup
      .string()
      .nullable()
      .test(
        'required-for-improvement',
        'Supplier is required for an improvement',
        function (value) {
          const { improvementValue } = enums(this);
          const hasImprovement = (this.parent?.units ?? []).some((unit) =>
            isEnum(unit?.valuationBasis, improvementValue)
          );
          return hasImprovement ? !isEmpty(value) : true;
        }
      ),
    revaluationReason: yup
      .string()
      .trim()
      .required('Revaluation Reason is required')
      .max(1000, 'Revaluation Reason must be at most 1000 characters')
  })
  .required();

export default assetRevaluationSchema;
