import * as yup from 'yup';

const emptyToNull = (value) => (value === '' ? null : value);

const companyValidationSchema = () =>
  yup.object({
    name: yup
      .string()
      .trim()
      .required('Company name is required')
      .max(100, 'Company name cannot be more than 100 characters'),
    code: yup
      .string()
      .trim()
      .required('Company short code is required')
      .max(10, 'Company short code cannot be more than 10 characters'),
    logo: yup.mixed().required('Logo is required'),
    favicon: yup.mixed().required('Favicon is required'),
    address: yup.string().nullable(),
    district: yup.string().trim().required('District is required'),
    division: yup.string().nullable(),
    country: yup
      .string()
      .transform(emptyToNull)
      .nullable()
      .required('Country is required'),
    taxId: yup.string().nullable(),
    vatRegistrationNo: yup.string().nullable(),
    phone: yup.string().nullable(),
    mobile: yup.string().nullable(),
    email: yup
      .string()
      .transform(emptyToNull)
      .nullable()
      .email('Enter a valid email address'),
    website: yup
      .string()
      .transform(emptyToNull)
      .nullable()
      .url('Enter a valid URL (e.g. https://www.example.com)'),
    isMultiCurrency: yup.boolean(),
    isMultiBranch: yup.boolean(),
    baseCurrencyCode: yup
      .string()
      .transform(emptyToNull)
      .nullable()
      .required('Base currency is required'),
    reportingCurrencies: yup.array().of(
      yup.object({
        code: yup.string().required('Select a currency'),
        initialRate: yup
          .number()
          .transform((value, original) =>
            original === '' || original === null ? undefined : value
          )
          .typeError('Rate must be a number')
          .moreThan(0, 'Rate must be greater than 0')
          .required('Rate is required')
      })
    )
  });

export default companyValidationSchema;

