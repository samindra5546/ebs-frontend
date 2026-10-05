// --- @accounting module ---
import { ChartOfAccounts } from '@accounting/utils/constants';

// A contra account only makes sense against a balance-sheet Asset or Liability.
export const isContraEligibleType = (accTypeId) => {
  const typeId = Number(accTypeId);
  return (
    typeId === ChartOfAccounts.Asset || typeId === ChartOfAccounts.Liability
  );
};

// Contra candidates are GLs of the SAME account type as the selected parent
// (Asset parent -> Asset GLs, Liability parent -> Liability GLs). `excludeId`
// keeps a GL from being offered as its own contra when editing.
export const buildContraOptions = (glList, accTypeId, excludeId) =>
  (glList ?? [])
    .filter(
      (gl) =>
        Number(gl?.accTypeId) === Number(accTypeId) && gl?.id !== excludeId
    )
    .map((gl) => ({
      ...gl,
      displayLabel: `${gl?.accName} (${gl?.accountNo})`
    }));
