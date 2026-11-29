// --- third-party packages ---
import * as yup from 'yup';

const hasValue = (value) => value !== '' && value !== null && value !== undefined;

const isNotApplicableName = (name) =>
  name?.trim().toLowerCase() === 'not applicable';

const isExcludedName = (name) => name?.trim().toLowerCase() === 'excluded';

// `optionsContextKey` names a `context.<key>` array (of {id, name}) passed to
// yupResolver via useForm's `context` option — e.g. context.vatStatusOptions.
// When the selected status option's name is "Not Applicable", the dependent
// field (AIT %/Amount, Payment Mode, ...) is treated as not required, same as
// when the status itself is empty.
const requiredWhenStatusGiven = (statusField, label, optionsContextKey) =>
  yup.mixed().when(statusField, {
    is: hasValue,
    then: (schema) =>
      schema.test('required', `${label} is required`, function (value) {
        const statusValue = this.parent?.[statusField];
        const options = optionsContextKey
          ? (this.options.context?.[optionsContextKey] ?? [])
          : [];
        const statusOptionName = options.find(
          (option) => option?.id === statusValue
        )?.name;
        if (isNotApplicableName(statusOptionName)) return true;
        return hasValue(value);
      }),
    otherwise: (schema) => schema.notRequired()
  });

// VAT %/AIT % are only required when the selected status option's name is
// "Excluded" - any other status (or no status selected) leaves them optional.
const requiredWhenStatusExcluded = (statusField, label, optionsContextKey) =>
  yup.mixed().when(statusField, {
    is: hasValue,
    then: (schema) =>
      schema.test('required', `${label} is required`, function (value) {
        const statusValue = this.parent?.[statusField];
        const options = optionsContextKey
          ? (this.options.context?.[optionsContextKey] ?? [])
          : [];
        const statusOptionName = options.find(
          (option) => option?.id === statusValue
        )?.name;
        if (!isExcludedName(statusOptionName)) return true;
        return hasValue(value);
      }),
    otherwise: (schema) => schema.notRequired()
  });

const purchaseOrderCreateSchema = yup
  .object({
    supplierId: yup.string().trim().required('Supplier is required'),
    placeOfDeliveryId: yup
      .string()
      .trim()
      .required('Delivery Location is required'),
    contactPerson: yup
      .string()
      .trim()
      .max(200, 'Contact Person cannot exceed 200 characters'),
    currencyId: yup.string().trim().required('Currency is required'),
    dateOrdered: yup
      .mixed()
      .nullable()
      .test(
        'required',
        'PO Date is required',
        (value) => value !== null && value !== undefined && value !== ''
      )
      // Compared against the END of today so a date picked for today always
      // passes — the picker returns local midnight, but a value carrying a
      // time-of-day would otherwise fail against a plain `new Date()`.
      .test('not-in-future', 'PO Date cannot be in the future', (value) => {
        if (!hasValue(value)) return true;

        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        return new Date(value) <= endOfToday;
      }),
    // Must fall strictly after Date of Order - same day as Date of Order (or
    // earlier) is rejected, mirroring the picker's own `min` restriction.
    expectedArrivalDate: yup
      .mixed()
      .nullable()
      .test(
        'required',
        'Expected Arrival Date is required',
        (value) => hasValue(value)
      )
      .test(
        'after-date-ordered',
        'Expected Arrival Date must be after PO Date',
        function (value) {
          if (!hasValue(value)) return true;

          const dateOrdered = this.parent?.dateOrdered;
          if (!hasValue(dateOrdered)) return true;

          const startOfDateOrdered = new Date(dateOrdered);
          startOfDateOrdered.setHours(0, 0, 0, 0);

          const startOfExpectedArrival = new Date(value);
          startOfExpectedArrival.setHours(0, 0, 0, 0);

          return startOfExpectedArrival > startOfDateOrdered;
        }
      ),
    remarks: yup
      .string()
      .trim()
      .max(255, 'Remarks cannot exceed 255 characters'),
    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Select an item from the list'),
          unitPrice: yup
            .number()
            .typeError('Unit Price is required')
            .required('Unit Price is required')
            .moreThan(0, 'Unit Price must be greater than 0')
        })
      )
      .min(1, 'At least one item is required'),
    terms: yup.object({
      // VAT %/AIT % are required only when their status is "Excluded"; the
      // Amount fields are not required for now.
      vatPercent: requiredWhenStatusExcluded(
        'vatStatus',
        'VAT %',
        'vatStatusOptions'
      ),
      aitPercent: requiredWhenStatusExcluded(
        'aitStatus',
        'AIT %',
        'aitStatusOptions'
      ),
      paymentMode: requiredWhenStatusGiven('paymentTerm', 'Payment Mode'),
      offerValidity: yup
        .string()
        .nullable()
        .max(100, 'Offer Validity cannot exceed 100 characters'),
      transportMode: yup
        .string()
        .nullable()
        .max(100, 'Transport Mode cannot exceed 100 characters')
    })
  })
  .required();

export default purchaseOrderCreateSchema;
