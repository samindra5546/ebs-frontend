// --- third-party packages ---
import * as yup from 'yup';

const depreciationSchedulerRunSchema = yup.object({
  // runType: yup
  //   .number()
  //   .typeError('Run Type is required')
  //   .required('Run Type is required'),
  // datePicker (AccDatePickerController/rsuite) stores a JS Date object in
  // RHF, not a string — yup.date() so validation matches the actual value.
  // periodStart: yup
  //   .date()
  //   .typeError('From Date is required')
  //   .required('From Date is required'),
  // periodEnd: yup
  //   .date()
  //   .typeError('To Date is required')
  //   .required('To Date is required'),
  assetGroupIds: yup
    .array()
    .min(1, 'Asset Group is required')
    .required('Asset Group is required')
});

export default depreciationSchedulerRunSchema;
