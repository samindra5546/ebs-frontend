export const PROD_ADMIN_PANEL_BASE_URL = 'http://192.168.169.98:30001';

export const PROD_FLIGHT_ADMIN_BASE_URL = 'http://192.168.169.98:30008';

export const PROD_AUTH_ADMIN_BASE_URL = 'http://10.70.57.91:2002';

export const PROD_ACCOUNTING_BASE_URL = 'http://10.70.57.91:2001';

export const PROD_REQUISITION_BASE_URL = 'http://10.70.57.91:2003';

export const PROD_RECONCILIATION_BASE_URL = PROD_ACCOUNTING_BASE_URL;

export const PROD_REVENUE_BASE_URL = 'http://10.70.57.91:2004';

export const PROD_ASSET_MGMT_BASE_URL = PROD_ACCOUNTING_BASE_URL;

// Purchase & Inventory is served by the accounting backend today. Point this at
// its own server once it is split out. Keep it BELOW PROD_ACCOUNTING_BASE_URL
// (an alias above its source is a boot-time TDZ crash).
export const PROD_PURCHASE_INVENTORY_BASE_URL = PROD_ACCOUNTING_BASE_URL;

export const PROD_SOCKET_ACCOUNTING_BASE_URL = PROD_ACCOUNTING_BASE_URL;

export const PROD_AI_ACCOUNTING_BASE_URL = 'http://10.70.62.2:8000';

// export const PROD_SOCKET_ACCOUNTING_BASE_URL = 'http://10.70.57.91:4001';

// export const PROD_SOCKET_ACCOUNTING_BASE_URL = 'ws://10.70.57.91:4001';
