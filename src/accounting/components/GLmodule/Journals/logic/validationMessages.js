/**
 * Centralised validation + submit message strings for single voucher entry.
 *
 * TODO(validation-messages): the wording here is the EXISTING (not-yet-corrected)
 * copy, kept identical during the restructure on purpose. The future validation-message
 * cleanup should happen HERE in one place — do not scatter message strings back into
 * the schema or the component.
 */

// Yup schema messages (used by Helpers365/SingleVoucherValidation.js)
export const VALIDATION_MESSAGES = {
  rate: {
    typeError: 'Rate must be a number',
    moreThanZero: 'Rate must be greater than 0',
    required: 'Rate is required'
  },
  transDate: 'Voucher Date is required',
  rateType: 'Rate type is required',
  voucherCategory: 'Voucher type is required',
  narration: 'Particular is required',
  requiredField: 'Required Field',
  // note the casing differs from `requiredField` — preserved as-is for now
  requiredFieldLower: 'Required field',
  accountNo: 'Required Field',
  validAccount: 'Valid Account Required',
  drOrCrRequired: 'One of Dr or Cr amount is required',
  // Voucher-wide balance rules. These moved out of SUBMIT_MESSAGES when they
  // stopped being submit-time toasts and became inline validation on the
  // totals row - wording aligned with batch voucher, which shows the same
  // three conditions (multiVoucherValidation.js). The toast copy carried an
  // "Error!" prefix that reads wrong under a field.
  totalMustBePositive: 'Total of Dr. or Cr. amount must be greater than zero',
  drCrMustBeEqual: 'Total Debit and Credit amounts must be equal',
  excludedDrCrMustBeEqual: 'Excluded Debit and Credit amounts must be equal',
  // zero-width space used to flag the paired field without showing a message
  zeroWidth: '​'
};

// Swal confirmation copy, shared by single voucher (Journals/index.jsx) and
// batch voucher (Helpers365/VoucherAccordionItem.jsx).
//
// UNUSED as of the cheque-accordion change: `discardChequeInfo` warned that
// unchecking "Include Cheque Information" meant the cheque entries wouldn't be
// saved. There is no checkbox and no opt-out any more, so nothing to warn
// about. Commented rather than deleted in case the opt-out ever comes back.
// export const CONFIRM_MESSAGES = {
//   discardChequeInfo:
//     'The cheque information you entered will <b>not be saved</b> with this voucher while this is unchecked.<br/><br/>Your entries stay on the form, so you can switch it back on if you change your mind.'
// };

// Submit-time toast messages (used by the submit hook)
export const SUBMIT_MESSAGES = {
  selectValidAccountAtRows: (rows) =>
    `Select a valid Account at row(s): ${rows.join(', ')}`,
  proceedWithoutAttachment: 'You want to proceed without any attachment?'
};
