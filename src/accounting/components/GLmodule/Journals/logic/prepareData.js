// --- @accounting module ---
import { reconGlTypes } from '@accounting/utils/constants';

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
      const updatedRow = { ...row, chartofAccountId: null };

      const fieldMap = {
        [reconGlTypes.Vendor]: 'supplierId',
        [reconGlTypes.Customer]: 'customerId',
        [reconGlTypes.Bank]: 'bankAccountId',
        [reconGlTypes.Employee]: 'employeeId',
        [reconGlTypes.Feeder]: 'feederId'
      };

      const targetField = fieldMap[row.reconGlFor];
      if (targetField) {
        updatedRow[targetField] = scbID;
      }

      return updatedRow;
    }

    return {
      ...row,
      reconGlId: null
    };
  });

  return { ...data, accountingTemplateDetails: detailsArr };
};
