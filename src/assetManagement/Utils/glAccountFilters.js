// --- other modules ---
import { ChartOfAccounts, reconGlTypes } from '@accounting/utils/constants';

export const GL_FILTERS = {
  depreciationExpense: { accTypeIds: [ChartOfAccounts.Expense] },
  accumulatedDepreciation: { accTypeIds: [ChartOfAccounts.Liability] },
  gainLoss: { accTypeIds: [ChartOfAccounts.Income] },
  revaluationReserve: {
    accTypeIds: [ChartOfAccounts.Liability, ChartOfAccounts.Equity]
  },
  payable: {
    accTypeIds: [ChartOfAccounts.Liability],
    reconGLFor: reconGlTypes.Vendor
  },
  expense: { accTypeIds: [ChartOfAccounts.Expense] },
  receivable: {
    accTypeIds: [ChartOfAccounts.Asset],
    reconGLFor: reconGlTypes.Customer
  },
  cash: { accTypeIds: [ChartOfAccounts.Asset] }
};

export const glNameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

export const matchesGlFilter = (gl, { accTypeIds, reconGLFor }) =>
  accTypeIds.includes(gl.accTypeId) &&
  (reconGLFor
    ? gl.isReconGL === true && gl.reconGLFor === reconGLFor
    : !gl.isReconGL);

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
