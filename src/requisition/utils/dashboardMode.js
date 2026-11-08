// --- @requisition module ---
import { STATUS_SCOPE_REF } from '@requisition/utils/statusNameCode';

/**
 * The requisition dashboard's mode (2026-11-08). ONE mode, page-wide: it picks
 * the status-tile group, which user field the Filters panel offers, and who
 * "me" is in every GetAll request.
 *
 *   maker    - what the user RAISED:   CreatedBy=<me>,  IsApprover=false.
 *              Tiles: "Raised by you". Filter offers Approver (other users).
 *   approver - what the user REVIEWS:  ApprovedBy=<me>, IsApprover=true.
 *              Tiles: "For your review". Filter offers Requested By (others).
 *
 * LoggedInId / LoggedInEmail are deliberately never sent (user decision).
 */
export const DASHBOARD_MODE = { MAKER: 'maker', APPROVER: 'approver' };

// Maker: the dashboard listed "created by me" before modes existed.
export const DEFAULT_DASHBOARD_MODE = DASHBOARD_MODE.MAKER;

// `tileGroup` is DashboardQuickInfo's STATUS_GROUPS key for the mode.
export const DASHBOARD_MODE_OPTIONS = [
  {
    mode: DASHBOARD_MODE.MAKER,
    label: 'Maker',
    hint: 'Requisitions raised by you',
    tileGroup: 'raised'
  },
  {
    mode: DASHBOARD_MODE.APPROVER,
    label: 'Approver',
    hint: 'Requisitions for your review',
    tileGroup: 'review'
  }
];

export const isDashboardMode = (value) =>
  Object.values(DASHBOARD_MODE).includes(value);

export const dashboardModeOption = (mode) =>
  DASHBOARD_MODE_OPTIONS.find((option) => option.mode === mode) ??
  DASHBOARD_MODE_OPTIONS[0];

/**
 * The mode a status tile belongs to: the user's own requisitions ('creator'
 * scope) are Maker tiles, the approver / notified ones are Approver tiles.
 * null for anything that is not a tile.
 */
export const modeOfTile = (tileKey) => {
  // Own keys only: the key comes from the URL, and `toString` must not count.
  if (!Object.prototype.hasOwnProperty.call(STATUS_SCOPE_REF, tileKey)) {
    return null;
  }
  const scope = STATUS_SCOPE_REF[tileKey];
  return scope === 'creator' ? DASHBOARD_MODE.MAKER : DASHBOARD_MODE.APPROVER;
};
