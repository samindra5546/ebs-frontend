// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import { ALLOCATION_STATUS } from './AssetAllocation.config';

const toDateOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const requiredText = (label, max) =>
  yup
    .string()
    .trim()
    .required(`${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const assetAllocationSchema = yup
  .object({
    employeeId: yup.string().required('Employee is required'),
    employeeName: requiredText('Employee Name', 200),
    employeeCode: requiredText('Employee Code', 50),
    registeredAssetCode: yup
      .string()
      .trim()
      .required('Asset Registration is required')
      .max(50, 'Asset Code must be at most 50 characters'),
    assetName: requiredText('Asset Name', 200),
    assetRegistrationDetailId: yup
      .string()
      .nullable()
      .test(
        'required-with-registration',
        'Asset is required',
        function (value) {
          const { isUpdate } = this.options?.context ?? {};
          if (isUpdate && !this.parent?.assetInfoId) return true;
          return Boolean(value);
        }
      ),
    assetAllocationStart: yup
      .mixed()
      .test(
        'required',
        'Allocation Start Date is required',
        (value) => toDateOrNull(value) !== null
      ),
    assetAllocationEnd: yup
      .mixed()
      .nullable()
      .test(
        'after-start',
        'Allocation End Date cannot be before the Start Date',
        function (value) {
          const end = toDateOrNull(value);
          const start = toDateOrNull(this.parent?.assetAllocationStart);
          if (!end || !start) return true;
          return end >= start;
        }
      ),
    location: requiredText('Location', 200),
    status: yup
      .number()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === null ? undefined : value
      )
      .typeError('Status is required')
      .oneOf(Object.values(ALLOCATION_STATUS), 'Select a valid Status')
      .required('Status is required')
  })
  .required();

export default assetAllocationSchema;
