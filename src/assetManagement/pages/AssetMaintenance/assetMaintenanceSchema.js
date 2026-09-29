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
    assetID: yup.string().required('Asset is required'),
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
    serviceVendor: yup.string().required('Service Vendor is required'),
    requestedBy: yup.string().required('Requested By is required'),
    approvedBy: yup.string().nullable(),
    totalMaintenanceCost: yup
      .number()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === null ? undefined : value
      )
      .typeError('Total Maintenance Cost must be a number')
      .required('Total Maintenance Cost is required')
      .moreThan(0, 'Total Maintenance Cost must be greater than 0'),
    scheduledDate: yup.mixed().nullable(),
    maintenanceDate: yup
      .mixed()
      .test(
        'required',
        'Maintenance Date is required',
        (value) => toDateOrNull(value) !== null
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
