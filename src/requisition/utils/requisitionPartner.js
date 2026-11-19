// --- other modules ---
import { API } from '@accounting/api/endpoints';
import { reconGlTypes } from '@accounting/utils/constants';

/**
 * Requisition types - the backend's enum (DropdownForRequisitionTypes returns
 * these ids with their names). The ids are fixed; the names are display text
 * only and are never matched on: a substring check like /payment/i would also
 * catch a later "Advance Payment" type and count it as both (user decision
 * 2026-11-19).
 */
export const REQUISITION_TYPE = Object.freeze({
  Purchase: 1,
  Payment: 2,
  Advance: 3,
  // Items drawn from stock: a detail row's Unit Price is optional - the
  // schema's rule, the column's "*" and the payload all follow
  // isStockRequisitionType.
  Stock: 4
});

// The form holds the id as a number once picked, but a saved requisition can
// bring it back as a string ("4"). Nothing picked ('' / null / undefined)
// never matches: no type has id 0, and Number(undefined) is NaN.
const isRequisitionType = (requisitionTypeId, type) =>
  Number(requisitionTypeId) === type;

/** Advance: carries Payment For + Partner, and the Advance-only Advance Purpose. */
export const isAdvanceRequisitionType = (requisitionTypeId) =>
  isRequisitionType(requisitionTypeId, REQUISITION_TYPE.Advance);

/** Payment: carries the same Payment For + Partner pair as Advance. */
export const isPaymentRequisitionType = (requisitionTypeId) =>
  isRequisitionType(requisitionTypeId, REQUISITION_TYPE.Payment);

/** Stock: Unit Price is optional on its detail rows. */
export const isStockRequisitionType = (requisitionTypeId) =>
  isRequisitionType(requisitionTypeId, REQUISITION_TYPE.Stock);

/**
 * Does this requisition type carry Payment For + Partner? Advance and Payment
 * do; everything else (Purchase, Stock) does not. Use this wherever those two
 * fields are shown, required or sent - and `isAdvanceRequisitionType` for what
 * is Advance-only.
 */
export const isPartnerRequisitionType = (requisitionTypeId) =>
  isAdvanceRequisitionType(requisitionTypeId) ||
  isPaymentRequisitionType(requisitionTypeId);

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

/**
 * Label of the Partner field: the chosen Partner Type's own name, except Vendor,
 * which reads "Supplier"; nothing chosen yet keeps the generic "Partner". Shared
 * by the field and its "<label> is required" message so they cannot disagree.
 */
export const getPartnerLabel = (partnerTypeOptions, partnerType) => {
  if (parseInt(partnerType) === reconGlTypes.Vendor) return 'Supplier';
  const name = partnerTypeOptions?.find(
    (option) => String(option?.id) === String(partnerType)
  )?.name;
  return name ?? 'Partner';
};
