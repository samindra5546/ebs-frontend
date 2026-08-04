import * as yup from 'yup';

const hasValue = (value) => value !== '' && value !== null && value !== undefined;

const isNotApplicableName = (name) =>
  name?.trim().toLowerCase() === 'not applicable';

// `optionsContextKey` names a `context.<key>` array (of {id, name}) passed to
// yupResolver via useForm's `context` option — e.g. context.vatStatusOptions.
// When the selected status option's name is "Not Applicable", the dependent
// field (VAT %/Amount, AIT %/Amount, ...) is treated as not required, same as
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

const purchaseOrderCreateSchema = yup
  .object({
    supplierId: yup.string().trim().required('Vendor Name is required'),
    placeOfDeliveryId: yup
      .string()
      .trim()
      .required('Place of Delivery is required'),
    currencyId: yup.string().trim().required('Currency is required'),
    dateOrdered: yup
      .mixed()
      .nullable()
      .test(
        'required',
        'Date Ordered is required',
        (value) => value !== null && value !== undefined && value !== ''
      ),
    remarks: yup
      .string()
      .trim()
      .max(255, 'Remarks cannot exceed 255 characters'),
    items: yup
      .array()
      .of(
        yup.object({
          productId: yup.string().trim().required('Product is required')
        })
      )
      .min(1, 'At least one item is required'),
    terms: yup.object({
      vatPercent: requiredWhenStatusGiven(
        'vatStatus',
        'VAT %',
        'vatStatusOptions'
      ),
      vatAmount: requiredWhenStatusGiven(
        'vatStatus',
        'VAT Amount',
        'vatStatusOptions'
      ),
      aitPercent: requiredWhenStatusGiven(
        'aitStatus',
        'AIT %',
        'aitStatusOptions'
      ),
      aitAmount: requiredWhenStatusGiven(
        'aitStatus',
        'AIT Amount',
        'aitStatusOptions'
      ),
      paymentMode: requiredWhenStatusGiven('paymentTerm', 'Payment Mode')
    })
  })
  .required();

export default purchaseOrderCreateSchema;
