// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import { isBankVoucherCode } from './initialConfiguration';
import {
  CHEQUE_FIELD_NAMES,
  hasChequeData
} from '../Journals/config/voucherSections';

/**
 * All-or-nothing validation for the cheque section.
 *
 * The "Include Cheque Information" checkbox used to be the explicit signal for
 * when cheque validation applied. Without it, requiring the fields for every
 * bank voucher would be wrong - plenty of bank vouchers carry no cheque at all -
 * and requiring nothing would let a half-filled cheque through. So the data
 * itself is the signal:
 *
 *   no cheque field filled  -> section is optional, nothing is required
 *   any cheque field filled -> ALL cheque fields are required
 *
 * Attached as an OBJECT-level test rather than per-field `.when()` on purpose:
 * each field's requirement depends on its five siblings, and mutual `.when()`
 * references make yup throw a cyclic-dependency error. An object test sees the
 * whole bag at once, and returning an aggregate ValidationError lets it raise a
 * separate, correctly-pathed error per missing field - so each one still prints
 * its own message under the input (and BankChequeSection's auto-expand still
 * sees them).
 *
 * Works for both shapes: `this.path` is undefined for single voucher's root
 * object and `moduleWiseTransactions[0]` for a batch voucher item, so the error
 * paths come out flat or nested to match.
 *
 * Returned as a yup test CONFIG so it chains onto whatever object schema needs
 * it - same shape as the existing `dr-or-cr` multi-error test in
 * SingleVoucherValidation.js.
 *
 * @param {string} message the "required" message to raise
 */
export const chequeAllOrNoneTest = (message) => ({
  name: 'cheque-all-or-none',
  // Regular function, not an arrow: the body needs yup's `this` for
  // createError/path.
  test: function (value) {
    // Belt and braces: the section only renders on the bank path, and switching
    // voucher type clears these fields - so stale data shouldn't be reachable.
    // Guarding anyway means it can never raise an error on a field the user has
    // no way to see.
    if (!isBankVoucherCode(value?.voucherCategoryCode)) return true;

    if (!hasChequeData(value)) return true;

    const missing = CHEQUE_FIELD_NAMES.filter((name) => !value?.[name]);
    if (!missing.length) return true;

    return new yup.ValidationError(
      missing.map((name) =>
        this.createError({
          path: this.path ? `${this.path}.${name}` : name,
          message
        })
      )
    );
  }
});
