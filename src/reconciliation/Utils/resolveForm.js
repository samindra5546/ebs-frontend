// --- third-party packages ---
import * as yup from 'yup';

/**
 * Shared by the bank line resolve modals (BankResolveLineModal for
 * Mismatched lines, BankFindingResolveModal for bank-side findings).
 */

/** Every resolution DTO caps reason/remark at 1000 characters (Swagger). */
export const RESOLVE_TEXT_MAX = 1000;

/** A trimmed text field, capped at RESOLVE_TEXT_MAX, optionally required. */
export const trimmedText = (label, { required }) => {
  let schema = yup
    .string()
    .trim()
    .max(
      RESOLVE_TEXT_MAX,
      `${label} must be at most ${RESOLVE_TEXT_MAX} characters`
    );
  if (required) schema = schema.required(`${label} is required`);
  return schema;
};

/**
 * The settlement account a voucher posts against, and its sub ledger - for
 * CreateVoucher (Mismatched gap) and CreateVouchers (bank-side findings).
 *
 * A recon GL needs a sub ledger (`subGlId`: the supplier / customer /
 * employee / bank account / feeder under it), as in voucher entry. Whether one
 * is needed is decided when the account is picked, so SettlementAccountField
 * writes it into the form as `subLedgerRequired` - a validation flag only,
 * never sent (see settlementAccountPayload).
 */
export const SETTLEMENT_ACCOUNT_DEFAULTS = {
  chartOfAccountId: '',
  subGlId: '',
  subLedgerRequired: false
};

export const SETTLEMENT_ACCOUNT_SCHEMA = {
  chartOfAccountId: yup.string().required('Choose an account'),
  subGlId: yup
    .string()
    .nullable()
    .when('subLedgerRequired', {
      is: true,
      then: (schema) => schema.required('Choose a sub ledger')
    })
};

/**
 * The account keys of the request. `subGlId` goes only with an account that
 * needs it - the DTOs reject unknown keys, so an empty one is left out rather
 * than sent as "" (same as an empty remark).
 */
export const settlementAccountPayload = (values) => ({
  chartOfAccountId: values.chartOfAccountId,
  ...(values.subLedgerRequired && values.subGlId
    ? { subGlId: values.subGlId }
    : {})
});

/**
 * "Step 1 done" - a two-step resolve's box once its first step has succeeded:
 * the same green tint the run lists use, text in `--text-main` for dark mode.
 */
export const RESOLVE_DONE_STYLE = {
  backgroundColor: 'color-mix(in srgb, var(--success) 25%, transparent)',
  color: 'var(--text-main)'
};

/** The boxes inside the modals - theme tokens, so dark mode reads too. */
export const RESOLVE_PANEL_STYLE = {
  backgroundColor: 'var(--table-row-muted-bg)',
  border: '1px solid var(--border-color)'
};
