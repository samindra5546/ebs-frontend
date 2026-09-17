// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { reconGlTypes } from '@accounting/utils/constants';

/**
 * Which recon-GL party types have a counterparty (S / C / E) dropdown, and
 * where each one loads its options from.
 *
 * ONE map for the whole GL module. It used to be three: batch voucher
 * (`Voucher365.jsx`), single voucher's pick-an-account path
 * (`useVoucherAccounts.js`) and single voucher's edit-mode hydration
 * (`Journals/logic/getReconGlDropdownUrl.js`) each built these URLs by hand,
 * and they had drifted apart:
 *
 *  - `useVoucherAccounts.js` handled Vendor/Customer/Bank but NOT Employee, so
 *    picking an employee-recon account in single voucher left `reqUrl` null ->
 *    an empty S/C/E dropdown -> the field renders readOnly, while `scbId` is
 *    still `required` when `isReconGL`. That is an unsatisfiable, submit-
 *    blocking validation error with no UI action that can clear it.
 *  - The edit-mode builder DID handle Employee, so the same voucher could be
 *    reopened and saved but never created - the two halves of single voucher
 *    disagreed with each other.
 *  - Batch handled Employee but omitted `hasReconGL=true&active=true` from its
 *    URL, unlike every other party dropdown in the app.
 *
 * Adding a type here now enables it in all three places at once.
 *
 * Bank deliberately takes no `hasReconGL`/`active` params - it hits a different
 * endpoint (BankAccount) that does not accept them, and it is spelled that way
 * everywhere else in the codebase too.
 */
export const RECON_DROPDOWN_URL = {
  [reconGlTypes.Vendor]: (reconGlId) =>
    `${API.SUPPLIER_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`,
  [reconGlTypes.Customer]: (reconGlId) =>
    `${API.CUSTOMER_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`,
  [reconGlTypes.Bank]: (reconGlId) =>
    `${API.DROPDOWN_ACCOUNT}?reconGlId=${reconGlId}`,
  [reconGlTypes.Employee]: (reconGlId) =>
    `${API.EMPLOYEE_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`,
  [reconGlTypes.Feeder]: (reconGlId) =>
    `${API.FEEDER_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`
};

/**
 * Does this party type have a dropdown at all?
 *
 * Callers used to gate on a hardcoded `reconGLType > 0 && < 4` range. Employee
 * is 6, so it fell outside that range and its dropdown could never open even
 * once a URL existed for it. Always ask the map, never a numeric range.
 */
export const hasReconDropdown = (reconGLType) =>
  Boolean(RECON_DROPDOWN_URL[parseInt(reconGLType)]);

/** Build the dropdown URL from a party TYPE (`reconGLFor`) + the recon GL id. */
export const buildReconDropdownUrl = (reconGLType, reconGlId) => {
  const buildUrl = RECON_DROPDOWN_URL[parseInt(reconGLType)];
  return buildUrl && reconGlId ? buildUrl(reconGlId) : null;
};

/**
 * A saved row identifies its party by which id field is populated, not by
 * `reconGLFor` - so edit-mode hydration has to come at the same question from
 * the other side. Order matters only in the (invalid) case of a row carrying
 * two ids; it matches the original if-chain.
 */
const RECON_TYPE_BY_ROW_ID_FIELD = [
  ['supplierId', reconGlTypes.Vendor, 'supplierName', 'supplierCode'],
  ['customerId', reconGlTypes.Customer, 'customerName', 'customerCode'],
  ['employeeId', reconGlTypes.Employee, 'employeeName', 'employeeCode'],
  ['feederId', reconGlTypes.Feeder, 'feederName', 'feederCode'],
  ['bankAccountId', reconGlTypes.Bank, 'bankAccountName', 'bankAccountNo']
];

export const getReconPartyFromRow = (row) => {
  const match = RECON_TYPE_BY_ROW_ID_FIELD.find(([field]) => row?.[field]);
  if (!match) return null;

  const [idField, reconGlFor, nameField, codeField] = match;
  return {
    id: row[idField],
    name: row?.partyName || row?.[nameField] || '',
    code: row?.[codeField] || '',
    reconGlFor
  };
};

/** Build the dropdown URL from a saved transaction ROW. */
export const buildReconDropdownUrlFromRow = (row) => {
  const party = getReconPartyFromRow(row);
  return party ? buildReconDropdownUrl(party.reconGlFor, row?.reconGlId) : null;
};
