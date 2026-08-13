import * as yup from 'yup';
import {
  FAVICON_FORMATS,
  LOGO_FORMATS
} from '../company-setup/company-setup.constants';

const emptyToNull = (value) => (value === '' ? null : value);

const fileExtension = (file) =>
  (file?.name?.split('.').pop() || '').toLowerCase();

const isSvg = (file) =>
  (file?.type || '').toLowerCase() === 'image/svg+xml' ||
  fileExtension(file) === 'svg';

const imageField = (label, formats) =>
  yup
    .mixed()
    .required(`${label} is required`)
    .test(
      'no-svg',
      `SVG files are not allowed. Upload ${formats.map((f) => f.toUpperCase()).join(', ')} instead.`,
      (value) => !(value instanceof File) || !isSvg(value)
    )
    .test(
      'allowed-format',
      `Invalid file type. Allowed formats: ${formats.map((f) => f.toUpperCase()).join(', ')}.`,
      (value) =>
        !(value instanceof File) || formats.includes(fileExtension(value))
    );

// Both reporting-currency rates share one rule; only the label differs.
const rateField = (label) =>
  yup
    .number()
    .transform((value, original) =>
      original === '' || original === null ? undefined : value
    )
    .typeError(`${label} must be a number`)
    .moreThan(0, `${label} must be greater than 0`)
    .required(`${label} is required`);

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
    logo: imageField('Logo', LOGO_FORMATS),
    favicon: imageField('Favicon', FAVICON_FORMATS),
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
    hasIATARate: yup.boolean(),
    baseCurrencyCode: yup
      .string()
      .transform(emptyToNull)
      .nullable()
      .required('Base currency is required'),
    reportingCurrencies: yup
      .array()
      .of(
        yup.object({
          code: yup.string().required('Select a currency'),
          initialBankRate: rateField('Bank rate'),
          // Always validated, even when "Has IATA Rate" is off: the repeater
          // mirrors the Bank figure into this field rather than leaving it
          // blank, so there is always a real number here to check.
          initialIATARate: rateField('IATA rate')
        })
      )

      .min(1, 'At least one reporting currency is required')

      // The base currency is now REQUIRED to be a reporting currency rather
      // than forbidden from being one: every company reports in its own base
      // currency, so ReportingCurrencyRepeater pins it as the first row the
      // moment one is picked. This is the safety net for that - it can only
      // fail if the base was selected and the pinned row was somehow lost.
      // Duplicate detection is unchanged.
      .test('reporting-currency-rules', function (rows) {
        const baseCode = this.parent?.baseCurrencyCode;
        const seen = new Set();
        const errors = [];

        (rows ?? []).forEach((row, index) => {
          const code = row?.code;
          if (!code) return;

          if (seen.has(code)) {
            errors.push(
              this.createError({
                path: `${this.path}[${index}].code`,
                message: 'This currency is already added'
              })
            );
          }

          seen.add(code);
        });

        if (baseCode && !seen.has(baseCode)) {
          errors.push(
            this.createError({
              path: this.path,
              message: 'The base currency must be added as a reporting currency'
            })
          );
        }

        return errors.length ? new yup.ValidationError(errors) : true;
      })
  });

export default companyValidationSchema;
