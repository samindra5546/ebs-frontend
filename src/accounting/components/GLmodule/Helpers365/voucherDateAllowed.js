import { fnIsVoucherDateAllowed } from './VoucherCommonFunction';

/**
 * Key under which the financial-period payload (`yearInfo.data` from
 * API.FinancialDateTransaction) is published to yup.
 *
 * It travels as RHF's form CONTEXT - `useForm({ context })` - not as a
 * yupResolver option: @hookform/resolvers overwrites `options.context` with
 * whatever RHF hands it (and warns about using the resolver option in dev).
 * RHF re-assigns `control._options = props` on EVERY render, so the context is
 * refreshed as soon as the period query resolves rather than frozen at mount.
 */
export const VOUCHER_DATE_CONTEXT_KEY = 'financialPeriod';

export const VOUCHER_DATE_NOT_ALLOWED_MESSAGE =
  'Transactions are not allowed on this date';

/**
 * Chainable rule: the voucher date must be one the date picker would accept -
 * inside the period's min/max and not a blocked weekend or holiday.
 *
 *   transDate: voucherDateAllowed(yup.date().required(M.transDate))
 *
 * Why this exists even though the calendar already greys those days out: the
 * voucher date field is rendered with `canEdit` (keyboard entry), and rsuite
 * does NOT filter typed input - `handleInputChange` calls `updateValue`
 * unconditionally, so a typed weekend/holiday lands in form state with only
 * calendar CLICKS being gated. Without this test the frontend never catches it.
 *
 * Applies in edit mode too, deliberately (user decision 2026-08-20): a voucher
 * whose date has since become non-working cannot be saved until the date is
 * moved. One rule everywhere, no dirty-tracking.
 */
export const voucherDateAllowed = (schema) =>
  schema.test(
    'voucher-date-allowed',
    VOUCHER_DATE_NOT_ALLOWED_MESSAGE,
    function validateVoucherDate(value) {
      // `required()` owns the empty case - don't report two errors for one field.
      if (!value) return true;

      const financialPeriod = this.options?.context?.[VOUCHER_DATE_CONTEXT_KEY];

      // Fails OPEN while the period query is still in flight. The rules arrive
      // asynchronously, so treating "not loaded yet" as invalid would block a
      // submit for a date that is perfectly legal.
      if (!financialPeriod) return true;

      return fnIsVoucherDateAllowed(value, financialPeriod);
    }
  );
