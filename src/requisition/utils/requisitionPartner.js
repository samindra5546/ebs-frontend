// --- other modules ---
import { API } from '@accounting/api/endpoints';
import { reconGlTypes } from '@accounting/utils/constants';

/**
 * "Advance" requisition types carry a partner (Partner Type + the partner
 * itself). The type dropdown only gives us an id and a name, so the match is on
 * the NAME. Change the pattern here if the type is ever renamed.
 */
export const ADVANCE_TYPE_PATTERN = /advance/i;

export const isAdvanceRequisitionType = (requisitionTypes, requisitionTypeId) => {
  if (
    requisitionTypeId === undefined ||
    requisitionTypeId === null ||
    requisitionTypeId === ''
  ) {
    return false;
  }

  const type = requisitionTypes?.find(
    (option) => String(option?.id) === String(requisitionTypeId)
  );

  return ADVANCE_TYPE_PATTERN.test(type?.name ?? '');
};

/**
 * Where each Partner Type (GetDropdownForReconGLFor id) loads its partners
 * from - the same endpoints the voucher's S / C / E dropdown uses
 * (`Helpers365/reconDropdownUrl.js`), but WITHOUT `reconGlId`: a requisition is
 * not tied to a recon GL, so the full active list is wanted. `hasReconGL` is
 * dropped with it - it only means something alongside a recon GL. Bank takes no
 * params at all (different endpoint, does not accept them).
 */
export const PARTNER_DROPDOWN = {
  [reconGlTypes.Vendor]: { endpoint: API.SUPPLIER_DD, params: { active: true } },
  [reconGlTypes.Customer]: {
    endpoint: API.CUSTOMER_DD,
    params: { active: true }
  },
  [reconGlTypes.Bank]: { endpoint: API.DROPDOWN_ACCOUNT },
  [reconGlTypes.Employee]: {
    endpoint: API.EMPLOYEE_DD,
    params: { active: true }
  },
  [reconGlTypes.Feeder]: { endpoint: API.FEEDER_DD, params: { active: true } }
};

/**
 * Does this Partner Type have a partner dropdown at all? Types without one
 * (e.g. GL, Gateway) are left out of the first dropdown, because a required
 * partner that can never be picked would make the form unsubmittable.
 */
export const hasPartnerDropdown = (partnerType) =>
  Boolean(PARTNER_DROPDOWN[parseInt(partnerType)]);

// Same "name (code)" label the voucher's S / C / E dropdown shows.
export const mapPartnerOption = (item) => ({
  id: item?.id,
  code: item?.code,
  name: item?.code ? `${item?.name} (${item?.code})` : item?.name
});
