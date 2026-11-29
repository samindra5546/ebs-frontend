// --- @purchaseInventory module ---
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';

// --- local ---
import {
  EMPTY_TERMS,
  TERMS_ENUM_KEYS,
  TERMS_NUMBER_KEYS,
  TERMS_TEXT_KEYS,
  getTermsFields
} from './purchaseOrderSetup.constants';

const isBlank = (value) =>
  value === null || value === undefined || value === '';

const positiveOrEmpty = (value) => (toNumber(value) > 0 ? toNumber(value) : '');

/**
 * CREATE: the Terms & Condition form values for a CS the user just picked,
 * from `terms` of the `PrefillFromCs` response.
 *
 * Every key is returned, so a term the CS leaves empty clears whatever was in
 * the form before. Numbers: an amount of 0 means "none" and stays blank, except
 * Delivery Charge, a read-only total, where a 0 from the CS shows as 0.
 */
export const buildTermsFromPrefill = (terms) => ({
  ...Object.fromEntries(
    [...TERMS_TEXT_KEYS, ...TERMS_ENUM_KEYS].map((key) => [
      key,
      terms?.[key] ?? ''
    ])
  ),
  ...Object.fromEntries(
    TERMS_NUMBER_KEYS.map((key) => [
      key,
      key === 'deliveryCharge'
        ? isBlank(terms?.[key])
          ? ''
          : toNumber(terms[key])
        : positiveOrEmpty(terms?.[key])
    ])
  )
});

/**
 * UPDATE: the form values for a saved PO, from `terms` of the `Get/{id}`
 * response. Values are used as the API stored them (no 0-to-blank rule), and
 * any key the response lacks keeps its empty default.
 */
export const buildTermsFromSaved = (terms) => ({
  ...EMPTY_TERMS,
  ...Object.fromEntries(
    Object.entries(terms ?? {}).map(([key, value]) => [key, value ?? ''])
  )
});

// A value that came from the CS is shown, not editable. The searchable dropdown
// only honours `readOnly`; the other controls honour `disabled`. A term the CS
// left empty stays editable.
const lockFields = (fields, lockedFields) =>
  lockedFields?.size
    ? fields.map((field) =>
        lockedFields.has(field.name)
          ? { ...field, disabled: true, readOnly: true, isClearable: false }
          : field
      )
    : fields;

/**
 * CREATE: the Terms & Condition fields. Values arrive from the CS the user
 * picked, so those the CS filled (`lockedFields`) are read-only; everything
 * else is editable.
 */
export const getCreateTermsFields = (params, lockedFields) =>
  lockFields(getTermsFields(params), lockedFields);

/**
 * UPDATE: the fields for a saved PO. Values arrive from `Get/{id}`. A PO made
 * from a CS (`lockedFields` built from its saved values) keeps those terms
 * read-only; a PO without a CS is fully editable.
 */
export const getUpdateTermsFields = (params, lockedFields) =>
  lockFields(getTermsFields(params), lockedFields);
