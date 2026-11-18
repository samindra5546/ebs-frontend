// --- @accounting module ---
import { buildQueryString } from '@accounting/utils/commonFunc';

/**
 * Shared by the four "Modify <party> Recon GL" screens (Supplier, Customer,
 * Employee, Feeder), whose party lists come from:
 *
 *   SupplierReconGlMap/GetSupplierReconGlMap
 *   CustomerReconGlMap/GetCustomerReconGls
 *   EmployeeReconGlMap/GetEmployeeReconGls
 *   FeederReconGlMap/GetPartiesByReconGl
 *
 * Each takes `reconGlId` plus `groupIds` (one or more partner groups). The
 * single `groupId` they used to take is gone (backend change, 2026-11-18).
 */

/**
 * Ids of the Group options picked in the modal's multi-select (react-select
 * stores the option objects). De-duplicated and sorted, so the same set of
 * groups always produces the same URL - and therefore hits the same React
 * Query cache entry - whatever order the groups were picked in.
 */
export const toGroupIds = (groups) =>
  [...new Set((groups ?? []).map((group) => group?.id).filter(Boolean))].sort();

/**
 * The party-lookup URL for a recon GL + group set.
 *
 * `groupIds` goes out as REPEATED keys (`groupIds=a&groupIds=b`), which
 * ASP.NET Core binds to a `List<Guid>`. Passing the array through axios
 * `params` instead would serialise it as `groupIds[]=a&groupIds[]=b`, which
 * the backend does not bind - so the URL is built here and the request is
 * made with no `params`.
 */
export const buildReconGlMapUrl = (endpoint, { reconGlId, groupIds }) =>
  `${endpoint}?${buildQueryString({ reconGlId, groupIds })}`;
