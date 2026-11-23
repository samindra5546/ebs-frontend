import { PROD_AI_ACCOUNTING_BASE_URL } from './prodVariables';

// COMPILE-TIME envs
export const ON_PRODUCTION = import.meta.env.PROD ?? false;
export const ENCRYPTION_SECRET_KEY =
  import.meta.env.VITE_ENCRYPTION_SECRET_KEY ||
  'BZVhSEsOi1g5sqrorAWKZULxkZ2d2NBQ';

// DEV server URLs (Vite envs take priority, fallback to runtime)
export const DEV_AUTH_ADMIN_BASE_URL = import.meta.env.VITE_AUTH_ADMIN_BASE_URL;

export const DEV_FLIGHT_ADMIN_BASE_URL = import.meta.env
  .VITE_FLIGHT_ADMIN_BASE_URL;

export const DEV_ADMIN_PANEL_BASE_URL = import.meta.env
  .VITE_ADMIN_PANEL_BASE_URL;

export const DEV_ACCOUNTING_BASE_URL = import.meta.env.VITE_ACCOUNTING_BASE_URL;

export const DEV_ASSET_MGMT_BASE_URL = import.meta.env.VITE_ASSET_MGMT_BASE_URL;

// Optional: unset -> ServerEndpoints uses the prod value. It does NOT follow
// VITE_ACCOUNTING_BASE_URL, so set both when pointing at a local backend.
export const DEV_PURCHASE_INVENTORY_BASE_URL = import.meta.env
  .VITE_PURCHASE_INVENTORY_BASE_URL;

export const DEV_REQUISITION_BASE_URL = import.meta.env
  .VITE_REQUISITION_BASE_URL;

// Optional: `.env` is gitignored, so with no VITE_RECONCILIATION_BASE_URL set
// this stays undefined and ServerEndpoints falls back to the prod value.
export const DEV_RECONCILIATION_BASE_URL = import.meta.env
  .VITE_RECONCILIATION_BASE_URL;

// Optional, same as reconciliation: unset -> ServerEndpoints uses the prod value.
export const DEV_REVENUE_BASE_URL = import.meta.env.VITE_REVENUE_BASE_URL;

export const DEV_AI_ACCOUNTING_BASE_URL = import.meta.env
  .VITE_AI_ACCOUNTING_BASE_URL;

export const DEV_SOCKET_ACCOUNTING_BASE_URL = import.meta.env
  .VITE_SOCKET_ACCOUNTING_BASE_URL;
