import * as yup from 'yup';

/**
 * Validation for a voucher's `rates` object - one entry per reporting currency,
 * keyed by currency id (see RATES_FIELD in rateInformation.js).
 *
 * The set of keys is decided at runtime by company setup, so it can't be
 * declared statically the way `usdToTargetRate`/`usdToBDTRate` were. `yup.lazy`
 * builds the shape from whatever the form actually holds, which is exactly the
 * currencies the entry form rendered - RHF only writes keys the hook put there,
 * and the hook replaces the whole object when the currency set changes, so a
 * currency that no longer applies can't linger and be validated as a phantom.
 *
 * Errors land on `rates.<currencyId>`, i.e. the field's own path, so each one
 * prints under its own input (needs `nestedData` on the field - see the note in
 * voucher-cheque-section's CustomFieldLayout gotcha).
 */
/**
 * Deliberately `mixed()` with one hand-rolled test rather than the obvious
 * `number().transform(...).required()`.
 *
 * yup's object cast OMITS any key whose own cast returns `undefined`, and the
 * lazy above re-resolves its shape from the CAST value - so a `number()` field
 * that transforms '' to undefined deletes its own key before the shape is
 * rebuilt, and an empty rate silently validates as if the currency were never
 * there. `mixed()` casts to itself, so the key survives and the test runs.
 *
 * One test, not three, so a single field can only ever raise one message.
 */
const rateField = yup.mixed().test('rate', function (value) {
  const raw = value === undefined || value === null ? '' : String(value).trim();

  if (!raw) return this.createError({ message: 'Rate is required' });

  const rate = Number(raw);
  if (!Number.isFinite(rate))
    return this.createError({ message: 'Rate must be a number' });

  if (rate <= 0)
    return this.createError({ message: 'Rate must be greater than 0' });

  return true;
});

export const ratesSchema = () =>
  yup.lazy((value) =>
    yup.object(
      Object.keys(value ?? {}).reduce((shape, currencyId) => {
        shape[currencyId] = rateField;
        return shape;
      }, {})
    )
  );
