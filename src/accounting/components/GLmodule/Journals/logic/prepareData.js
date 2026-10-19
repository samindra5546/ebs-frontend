// --- @accounting module ---
import { reconGlTypes } from '@accounting/utils/constants';

const PARTY_FIELD_BY_RECON_TYPE = {
  [reconGlTypes.Vendor]: 'supplierId',
  [reconGlTypes.Customer]: 'customerId',
  [reconGlTypes.Bank]: 'bankAccountId',
  [reconGlTypes.Employee]: 'employeeId',
  [reconGlTypes.Feeder]: 'feederId'
};

// A row loaded from a saved template still carries the party id it was saved
// with. Changing the row to another party type only writes the NEW id field, so
// the old one has to be cleared or both are sent (e.g. employeeId + supplierId).
const clearedPartyIds = Object.fromEntries(
  Object.values(PARTY_FIELD_BY_RECON_TYPE).map((field) => [field, null])
);

/**
 * Normalises the form data for template save/update.
 *
 * For a recon row (Supplier/Customer/Bank/Employee/Feeder): clears `chartofAccountId`
 * and sets the matching id field (supplierId/customerId/bankAccountId/employeeId/
 * feederId) — recon XOR COA.
 * For a non-recon row: clears `reconGlId`.
 *
 * Returns the data with the normalised rows under `accountingTemplateDetails`.
 * Pure function — no React, no side effects.
 */
export const prepareData = (formData) => {
  const data = formData;
  const detailsArr = data?.transactionDetailsGlobals?.map((row) => {
    if (row?.isReconGL) {
      const scbID = row?.scbId;
      const updatedRow = {
        ...row,
        ...clearedPartyIds,
        chartofAccountId: null
      };

      const targetField = PARTY_FIELD_BY_RECON_TYPE[row.reconGlFor];
      if (targetField) {
        updatedRow[targetField] = scbID;
      }

      return updatedRow;
    }

    return {
      ...row,
      ...clearedPartyIds,
      reconGlId: null
    };
  });

  return { ...data, accountingTemplateDetails: detailsArr };
};
