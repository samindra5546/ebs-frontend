// --- third-party packages ---
import * as yup from 'yup';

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

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const requiredAmountOnCreate = (label) =>
  yup
    .number()
    .transform(emptyToUndefined)
    .when('$isUpdate', {
      is: true,
      otherwise: (schema) =>
        schema
          .typeError(`${label} must be a number`)
          .required(`${label} is required`)
          .min(0, `${label} cannot be negative`)
    });

const optionalAmount = (label) =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`);

// Dropdown values are ints; '' (nothing picked) must read as missing, while
// 0 (warranty "InWarranty") must stay a real value.
const requiredEnum = (label) =>
  yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? undefined : value
    )
    .typeError(`${label} is required`)
    .required(`${label} is required`);

const notBefore = (otherField) =>
  function (value) {
    const current = toDateOrNull(value);
    const other = toDateOrNull(this.parent?.[otherField]);
    if (!current || !other) return true;
    return current >= other;
  };

const assetMaintenanceSchema = yup
  .object({
    assetID: yup
      .string()
      .nullable()
      .when('$isUpdate', {
        is: true,
        otherwise: (schema) => schema.required('Asset Registration is required')
      }),
    assetRegistrationDetailId: yup
      .string()
      .nullable()
      .required('Asset is required'),
    // Optional: an unallocated asset can go to maintenance too.
    assetAllocationID: yup.string().nullable(),
    maintenanceType: requiredEnum('Maintenance Type'),
    workOrderStatus: requiredEnum('Work Order Status'),
    warrantyStatus: requiredEnum('Warranty Status'),
    status: requiredEnum('Status'),
    issueReported: requiredText('Issue Reported', 1000),
    maintenanceReason: requiredText('Maintenance Reason', 1000),
    downTime: requiredText('Down Time', 100),
    technicianName: requiredText('Technician Name', 200),
    serviceVendor: yup
      .string()
      .nullable()
      .when('$isUpdate', {
        is: true,
        otherwise: (schema) => schema.required('Supplier is required')
      }),
    requestedBy: yup
      .string()
      .nullable()
      .when('$isUpdate', {
        is: true,
        otherwise: (schema) => schema.required('Requested By is required')
      }),
    approvedBy: yup.string().nullable(),
    estimatedCost: requiredAmountOnCreate('Estimated Cost'),
    actualCost: requiredAmountOnCreate('Actual Cost'),
    sparePartsCost: optionalAmount('Spare Parts Cost'),
    // Derived from actual + spare parts and read-only, so the message names the
    // two inputs the user can actually change. Skipped on update, where every
    // cost is locked to what was saved at creation.
    totalMaintenanceCost: yup
      .number()
      .transform(emptyToUndefined)
      .when('$isUpdate', {
        is: true,
        otherwise: (schema) =>
          schema
            .typeError('Enter the Actual Cost and/or Spare Parts Cost')
            .required('Enter the Actual Cost and/or Spare Parts Cost')
            .min(0, 'Total Maintenance Cost cannot be negative')
      }),
    scheduledDate: yup.mixed().nullable(),
    maintenanceDate: yup
      .mixed()
      .test(
        'required',
        'Maintenance Date is required',
        (value, ctx) =>
          Boolean(ctx.options?.context?.isUpdate) ||
          toDateOrNull(value) !== null
      ),
    nextScheduleDate: yup
      .mixed()
      .nullable()
      .test(
        'after-maintenance',
        'Next Schedule Date cannot be before the Maintenance Date',
        notBefore('maintenanceDate')
      )
  })
  .required();

export default assetMaintenanceSchema;
