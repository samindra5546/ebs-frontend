// --- third-party packages ---
import * as yup from 'yup';

const toDateOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const dayValue = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const glRequiredWhenNewCost = (glKey) =>
  yup
    .string()
    .nullable()
    .test(
      'required-for-new-cost',
      'GL Name & Code is required',
      function (value) {
        const openFields = this.options?.context?.openCostFields?.[glKey] ?? [];
        const newTotal = openFields.reduce(
          (sum, name) => sum + (Number(this.parent?.[name]) || 0),
          0
        );
        return newTotal <= 0 || Boolean(value);
      }
    );

const assetRegistrationOtherCostSchema = yup.object({
  installationGlId: glRequiredWhenNewCost('installationGlId'),
  carryingGlId: glRequiredWhenNewCost('carryingGlId'),
  otherCostGlId: glRequiredWhenNewCost('otherCostGlId'),
  transDate: yup
    .mixed()
    .nullable()
    .test(
      'required',
      'Transaction Date is required',
      (value) => !!toDateOrNull(value)
    )
    .test(
      'not-before-acquisition',
      'Transaction Date cannot be before the Date of Acquisition',
      function (value) {
        const date = toDateOrNull(value);
        const acquired = toDateOrNull(this.options?.context?.acquisitionDate);
        if (!date || !acquired) return true;
        return dayValue(date) >= dayValue(acquired);
      }
    )
    .test(
      'not-in-future',
      'Transaction Date cannot be in the future',
      (value) => {
        const date = toDateOrNull(value);
        return !date || dayValue(date) <= dayValue(new Date());
      }
    ),
  remarks: yup
    .string()
    .nullable()
    .trim()
    .max(1000, 'Remarks must be at most 1000 characters')
});

export default assetRegistrationOtherCostSchema;
