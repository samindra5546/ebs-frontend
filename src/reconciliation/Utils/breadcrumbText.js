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
    MATCHING_SETTINGS: 'Threshold Settings'
  },

  bankReconciliation: {
    TITLE_TEXT: 'Reconciliation',
    BANK_RECONCILIATION_TITLE_TEXT: 'Bank Reconciliation',
    UPLOAD_STATEMENT: 'Upload Bank Statement'
  },

  bankUploaded: {
    TITLE_TEXT: 'Reconciliation',
    BANK_UPLOADED_TITLE_TEXT: 'Bank Uploaded Statements',
    BANK_UPLOADED_LIST: 'Uploaded Bank Statement List',
    BANK_UPLOADED_DETAILS: 'Bank Statement Details',
    BANK_UPLOADED_LINES: 'Imported Lines'
  },

  bankStatementFormat: {
    TITLE_TEXT: 'Reconciliation',
    BANK_STATEMENT_FORMAT_TITLE_TEXT: 'Bank Statement Format',
    BANK_STATEMENT_FORMAT_LIST: 'Bank Statement Format List',
    BANK_STATEMENT_FORMAT_DETAILS: 'Bank Statement Format Details',
    BANK_STATEMENT_FORMAT_CREATE: 'New Bank Statement Format',
    BANK_STATEMENT_FORMAT_UPDATE: 'Edit Bank Statement Format',
    CREATE: 'Create',
    UPDATE: 'Update'
  },

  bankRunHistory: {
    TITLE_TEXT: 'Reconciliation',
    BANK_RUN_HISTORY_TITLE_TEXT: 'Bank Reconciliation Run History',
    BANK_RUN_HISTORY_LIST: 'Previous Bank Runs',
    BANK_RUN_DETAILS_TITLE_TEXT: 'Bank Run Details'
  },

  supplierUploaded: {
    TITLE_TEXT: 'Reconciliation',
    SUPPLIER_UPLOADED_TITLE_TEXT: 'Supplier Uploaded Statements',
    SUPPLIER_UPLOADED_LIST: 'Uploaded Statement List',
    SUPPLIER_UPLOADED_DETAILS: 'Statement Details',
    SUPPLIER_UPLOADED_LINES: 'Imported Lines'
  }
};
