/* 
--- Developer Note ---

Modify this file on specific deployment environments branch only. For example:
- change dev server endpoints and commit directly to b2c-first-trip/deployment-dev 
- change stage server endpoints and commit directly to b2c-first-trip/deployment-stage

By ignoring modification of this in development branches of specific teams, no conflicts should occur.
If endpoints are changed in development branch, also make a commit into deployment branches instead of main branch, as we merge code from main branches into our own development branches.
Main branch should not contain any endpoints except dev server.

Dev Server: http://192.168.61.26:5xxx|3xxxx
Stage Server: http://18.138.20.165:6xxx

--- End of Developer Note ---
*/

export const PROD_ADMIN_PANEL_BASE_URL = 'http://192.168.169.98:30001';

export const PROD_FLIGHT_ADMIN_BASE_URL = 'http://192.168.169.98:30008';

export const PROD_AUTH_ADMIN_BASE_URL = 'http://10.70.57.91:4002';

export const PROD_ACCOUNTING_BASE_URL = 'http://10.70.57.91:4001';

export const PROD_REQUISITION_BASE_URL = 'http://10.70.57.91:4103';

// TODO: point at the real reconciliation service once its host is known.
// Defaulted to the accounting server rather than left undefined - an undefined
// baseURL makes axios issue RELATIVE requests, which silently hit the Vite dev
// server and 404 as HTML instead of failing visibly.
// Declared AFTER PROD_ACCOUNTING_BASE_URL on purpose: this file is evaluated
// top-to-bottom, and referencing a later const throws
// "Cannot access '...' before initialization" at boot.
export const PROD_RECONCILIATION_BASE_URL = PROD_ACCOUNTING_BASE_URL;

export const PROD_ASSET_MGMT_BASE_URL = PROD_ACCOUNTING_BASE_URL;
// export const PROD_ASSET_MGMT_BASE_URL = 'http://192.168.61.26:5302';

export const PROD_AI_ACCOUNTING_BASE_URL = 'http://10.70.62.2:8000';

// export const PROD_SOCKET_ACCOUNTING_BASE_URL = 'http://10.70.57.91:4001';

// export const PROD_SOCKET_ACCOUNTING_BASE_URL = 'ws://10.70.57.91:4001';

export const PROD_SOCKET_ACCOUNTING_BASE_URL = PROD_ACCOUNTING_BASE_URL;
