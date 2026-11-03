// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import { isCompletedWorkOrder } from './AssetMaintenance.config';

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

const optionalText = (label, max) =>
  yup
    .string()
    .trim()
    .nullable()
    .max(max, `${label} must be at most ${max} characters`);

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const optionalAmount = (label) =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`);

// Dropdown values are ints; '' (nothing picked) must read as missing.
const requiredEnum = (label) =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError(`${label} is required`)
    .required(`${label} is required`);

const requiredId = (label) =>
  yup.string().nullable().required(`${label} is required`);

const notBefore = (otherField) =>
  function (value) {
    const current = toDateOrNull(value);
    const other = toDateOrNull(this.parent?.[otherField]);
    if (!current || !other) return true;
    return current >= other;
  };

const isCompletedUpdate = (ctx) => {
  const { isUpdate, workOrderStatusOptions } = ctx.options.context ?? {};
  const form = ctx.from?.[ctx.from.length - 1]?.value;
  return (
    Boolean(isUpdate) &&
    isCompletedWorkOrder(workOrderStatusOptions, form?.workOrderStatus)
  );
};

const requiredWhenCompleted = (schema, label) =>
  schema.test(
    'required-when-completed',
    `${label} is required`,
    function (value) {
      if (!isCompletedUpdate(this)) return true;
      return value !== undefined && value !== null;
    }
  );

const unitSchema = yup.object({
  estimatedCost: optionalAmount('Estimated Cost').required(
    'Estimated Cost is required'
  ),
  actualCost: requiredWhenCompleted(
    optionalAmount('Actual Cost'),
    'Actual Cost'
  ),
  sparePartsCost: requiredWhenCompleted(
    optionalAmount('Spare Parts Cost'),
    'Spare Parts Cost'
  )
});

const assetMaintenanceSchema = yup
  .object({
    assetGroupId: yup
      .string()
      .nullable()
      .test('required', 'Asset Group is required', function (value) {
        return Boolean(this.options.context?.isUpdate) || Boolean(value);
      }),
    units: yup.array().of(unitSchema).min(1, 'Add at least one asset'),
    maintenanceType: requiredEnum('Maintenance Type'),
    workOrderStatus: requiredEnum('Work Order Status'),
    issueReported: requiredText('Issue Reported', 1000),
    maintenanceReason: requiredText('Maintenance Reason', 1000),
    downTime: optionalText('Down Time', 100),
    technicianName: optionalText('Technician Name', 200),
    supplierId: requiredId('Supplier'),
    requestedBy: requiredId('Requested By'),
    approvedBy: yup.string().nullable(),
    scheduledDate: yup.mixed().nullable(),
    maintenanceDate: yup
      .mixed()
      .test(
        'required',
        'Maintenance Date is required',
        (value) => toDateOrNull(value) !== null
      ),
    completionDate: yup
      .mixed()
      .nullable()
      .test(
        'required-when-completed',
        'Completion Date is required when the work order is completed',
        function (value) {
          const { isUpdate, workOrderStatusOptions } =
            this.options.context ?? {};
          if (
            !isUpdate ||
            !isCompletedWorkOrder(
              workOrderStatusOptions,
              this.parent?.workOrderStatus
            )
          )
            return true;
          return toDateOrNull(value) !== null;
        }
      )
      .test(
        'after-maintenance',
        'Completion Date cannot be before the Maintenance Date',
        notBefore('maintenanceDate')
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
