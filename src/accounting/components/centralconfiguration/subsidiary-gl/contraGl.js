// --- @accounting module ---
import { ChartOfAccounts } from '@accounting/utils/constants';

// A contra account only makes sense against a balance-sheet Asset, Liability or Equity.
export const isContraEligibleType = (accTypeId) => {
  const typeId = Number(accTypeId);
  return (
    typeId === ChartOfAccounts.Asset ||
    typeId === ChartOfAccounts.Liability ||
    typeId === ChartOfAccounts.Equity
  );
};
