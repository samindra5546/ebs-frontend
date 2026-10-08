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

/** The boxes inside the modals - theme tokens, so dark mode reads too. */
export const RESOLVE_PANEL_STYLE = {
  backgroundColor: 'var(--table-row-muted-bg)',
  border: '1px solid var(--border-color)'
};
