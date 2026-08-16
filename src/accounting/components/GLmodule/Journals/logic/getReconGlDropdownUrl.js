import { API } from '@/accounting/api/endpoints';

/**
 * Recon-GL SCB dropdown URL depends on which party type the row is linked to.
 * Pure function — no React, no side effects.
 */
export const getReconGlDropdownUrl = (item) => {
  if (item.supplierId) {
    return `${API.SUPPLIER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
  }
  if (item.customerId) {
    return `${API.CUSTOMER_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
  }
  if (item.employeeId) {
    return `${API.EMPLOYEE_DD}?reconGlId=${item.reconGlId}&hasReconGL=true&active=true`;
  }
  if (item.bankAccountId) {
    return `${API.DROPDOWN_ACCOUNT}?reconGlId=${item.reconGlId}`;
  }
  return null;
};
