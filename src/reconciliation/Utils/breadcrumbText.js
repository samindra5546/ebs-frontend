/**
 * Breadcrumb / document-title labels for the reconciliation module.
 *
 * Same shape as the asset module's own `Utils/breadcrumbText.js` - one block
 * per screen, so a page never inlines its title string.
 */
export const BREADCRUMB_TEXT = {
  otaReconciliation: {
    TITLE_TEXT: 'Reconciliation',
    OTA_RECONCILIATION_TITLE_TEXT: 'OTA Reconciliation',
    OTA_RECONCILIATION_LIST: 'OTA Reconciliation List'
  },

  runHistory: {
    TITLE_TEXT: 'Reconciliation',
    RUN_HISTORY_TITLE_TEXT: 'Reconciliation Run History',
    RUN_HISTORY_LIST: 'Previous Runs',
    RUN_DETAILS_TITLE_TEXT: 'Run Details'
  },

  bankReconciliationSettings: {
    TITLE_TEXT: 'Reconciliation',
    BANK_RECONCILIATION_SETTINGS_TITLE_TEXT: 'Bank Reconciliation Settings',
    MATCHING_SETTINGS: 'Matching Settings'
  },

  supplierUploaded: {
    TITLE_TEXT: 'Reconciliation',
    SUPPLIER_UPLOADED_TITLE_TEXT: 'Supplier Uploaded Statements',
    SUPPLIER_UPLOADED_LIST: 'Uploaded Statement List',
    SUPPLIER_UPLOADED_DETAILS: 'Statement Details',
    SUPPLIER_UPLOADED_LINES: 'Imported Lines'
  }
};
