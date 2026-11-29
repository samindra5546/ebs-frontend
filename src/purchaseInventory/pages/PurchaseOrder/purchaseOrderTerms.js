// --- @purchaseInventory module ---
import { toNumber } from '@purchaseInventory/Utils/documentFormHelpers';

// --- local ---
import {
  EMPTY_TERMS,
  TERMS_ENUM_KEYS,
  TERMS_NUMBER_KEYS,
  TERMS_TEXT_KEYS
} from './purchaseOrderSetup.constants';

const isBlank = (value) =>
  value === null || value === undefined || value === '';

const positiveOrEmpty = (value) => (toNumber(value) > 0 ? toNumber(value) : '');

/**
 * CREATE: the Terms & Condition form values for a CS the user just picked,
 * from `terms` of the `PrefillFromCs` response.
 *
 * Every key is returned, so a term the CS leaves empty clears whatever was in
 * the form before. Numbers: an amount of 0 means "none" and stays blank - except
 * Delivery Charge, which is a read-only total, so a 0 from the CS shows as 0.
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
