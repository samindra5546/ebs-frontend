// --- third-party packages ---
import * as yup from 'yup';

const isSaleMethod = (ctx, method) => {
  const saleValue = ctx?.options?.context?.saleMethodValue;
  return saleValue !== undefined && String(method) === String(saleValue);
};

const isCreditPayment = (ctx, paymentType) => {
  const creditValue = ctx?.options?.context?.creditPaymentValue;
  return (
    creditValue !== undefined && String(paymentType) === String(creditValue)
  );
};

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === '';

const assetDisposalSchema = yup
  .object({
    assetGroupId: yup.string().nullable().required('Asset Group is required'),
    assetRegistrationId: yup
      .string()
      .nullable()
      .required('Asset Registration is required'),
    assetRegistrationDetailIds: yup
      .array()
      .min(1, 'Select at least one Asset Code')
      .required('Select at least one Asset Code'),
    disposalDate: yup
      .mixed()
      .test('required', 'Disposal Date is required', (value) => {
        if (!value) return false;
        return !Number.isNaN(new Date(value).getTime());
      }),
    disposalMethod: yup
      .string()
      .nullable()
      .required('Disposal Method is required'),
    paymentType: yup
      .string()
      .nullable()
      .test('required-for-sale', 'Payment Type is required', function (value) {
        if (!isSaleMethod(this, this.parent?.disposalMethod)) return true;
        return !isEmpty(value);
      }),
    saleValue: yup
      .mixed()
      .test('number', 'Sale Value must be a number', (value) =>
        isEmpty(value) ? true : !Number.isNaN(Number(value))
      )
      .test('min', 'Sale Value cannot be negative', (value) =>
        isEmpty(value) ? true : Number(value) >= 0
      )
      .test(
        'required-for-sale',
        'Sale Value is required for a sale',
        function (value) {
          if (!isSaleMethod(this, this.parent?.disposalMethod)) return true;
          return !isEmpty(value);
        }
      ),
    customerId: yup
      .string()
      .nullable()
      .test(
        'required-for-credit',
        'Customer is required for a credit sale',
        function (value) {
          const { disposalMethod, paymentType } = this.parent ?? {};
          if (!isSaleMethod(this, disposalMethod)) return true;
          if (!isCreditPayment(this, paymentType)) return true;
          return !isEmpty(value);
        }
      ),
    customerName: yup
      .string()
      .nullable()
      .max(200, 'Customer Name must be at most 200 characters'),
    customerCode: yup
      .string()
      .nullable()
      .max(50, 'Customer Code must be at most 50 characters'),
    disposalReason: yup
      .string()
      .trim()
      .required('Disposal Reason is required')
      .max(1000, 'Disposal Reason must be at most 1000 characters')
  })
  .required();

export default assetDisposalSchema;
