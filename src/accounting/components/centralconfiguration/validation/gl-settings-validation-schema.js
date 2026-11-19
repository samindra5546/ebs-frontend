import * as yup from 'yup';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const glSettingsValidationSchema = () =>
  yup.object({
    parentLength: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Parent layer must be a number')
      .required('Parent layer is required')
      .integer('Parent layer must be a whole number')
      .min(1, 'Parent layer must be at least 1')
      .max(9, 'Parent layer must be a single digit'),
    glApprove: yup.boolean().default(false),
    accountComboFormat: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Account combo format is required')
      .required('Account combo format is required'),
    coaView: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('COA view is required')
      .required('COA view is required')
  });

export default glSettingsValidationSchema;
