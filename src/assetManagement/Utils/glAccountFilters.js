// --- other modules ---
import {
  ACCOUNT_SUB_TYPES,
  ChartOfAccounts,
  reconGlTypes
} from '@accounting/utils/constants';

export const GL_FILTERS = {
  depreciationExpense: {
    accTypeIds: [ChartOfAccounts.Expense],
    isRecon: false
  },
  accumulatedDepreciation: {
    accTypeIds: [ChartOfAccounts.Asset],
    isRecon: false,
    isContraGL: true
  },
  gainLoss: { accTypeIds: [ChartOfAccounts.Income], isRecon: false },
  revaluationReserve: {
    accTypeIds: [ChartOfAccounts.Liability, ChartOfAccounts.Equity],
    isRecon: false
  },
  payable: {
    accTypeIds: [ChartOfAccounts.Liability],
    isRecon: true,
    reconGLFor: reconGlTypes.Vendor
  },
  expense: { accTypeIds: [ChartOfAccounts.Expense], isRecon: false },
  receivable: {
    accTypeIds: [ChartOfAccounts.Asset],
    isRecon: true,
    reconGLFor: reconGlTypes.Customer
  },
  cash: { accTypeIds: [ChartOfAccounts.Asset], isRecon: false },
  renovation: { accTypeIds: [ChartOfAccounts.Asset], isRecon: false },
  cashAndBank: {
    accTypeIds: [ChartOfAccounts.Asset],
    accSubTypeIds: [
      ACCOUNT_SUB_TYPES.Cash,
      ACCOUNT_SUB_TYPES.Bank,
      ACCOUNT_SUB_TYPES.MobileBanking,
      ACCOUNT_SUB_TYPES.Card,
      ACCOUNT_SUB_TYPES.Wallet
    ]
  }
};

export const glNameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

export const matchesGlFilter = (
  gl,
  { accTypeIds, accSubTypeIds, isRecon, reconGLFor, isContraGL }
) =>
  (accTypeIds === undefined || accTypeIds.includes(gl.accTypeId)) &&
  (accSubTypeIds === undefined ||
    accSubTypeIds.includes(Number(gl.accountSubType))) &&
  (isRecon === undefined || Boolean(gl.isReconGL) === isRecon) &&
  (reconGLFor === undefined || gl.reconGLFor === reconGLFor) &&
  (isContraGL === undefined || Boolean(gl.isContraGL) === isContraGL);

export const withSavedGl = (filteredOptions, allOptions, savedGlId) => {
  if (!savedGlId || filteredOptions.some((gl) => gl.id === savedGlId)) {
    return filteredOptions;
  }
  const savedGl = allOptions.find((gl) => gl.id === savedGlId);
  return savedGl ? [savedGl, ...filteredOptions] : filteredOptions;
};

export const glPlaceholder = (isLoading, options) => {
  if (isLoading) return 'Loading GL...';
  return options.length ? 'Select GL' : 'No matching GL';
};
