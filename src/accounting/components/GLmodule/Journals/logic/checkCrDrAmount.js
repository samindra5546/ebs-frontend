/**
 * Sign convention for a single Dr/Cr row → the signed `drCrAmount` sent to the API.
 * Debit is positive, Credit is negative. A row with neither returns null.
 *
 * Pure function — no React, no side effects.
 */
export function checkCrDrAmount({ drAmount, crAmount }) {
  const _drAmount = parseFloat(drAmount);
  const _crAmount = parseFloat(crAmount);

  if (_drAmount > 0) return parseFloat(drAmount);
  else if (_crAmount > 0) return -crAmount;
  else return null;
}
