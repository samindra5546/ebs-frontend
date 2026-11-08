// --- @requisition module ---
import { STATUS_SCOPE_REF } from '@requisition/utils/statusNameCode';

/**
 * Maker / Approver mode of the requisition lists (2026-11-08) - the dashboard
 * and Requisition Reports share it, so both send GetAll the same thing:
 *
 *   maker    - what the user RAISED:   CreatedBy=<me>,  IsApprover=false.
 *              The filter offers Approver (other users).
 *   approver - what the user REVIEWS:  ApprovedBy=<me>, IsApprover=true.
 *              The filter offers Requested By (other users).
 *
 * The user's own side is never a field and never stored - withModeIdentity
 * adds it per request. LoggedInId / LoggedInEmail are deliberately never sent
 * (user decision). Each page picks its own default mode.
 */
export const REQUISITION_MODE = { MAKER: 'maker', APPROVER: 'approver' };

// `tileGroup` is DashboardQuickInfo's STATUS_GROUPS key for the mode.
export const REQUISITION_MODE_OPTIONS = [
  {
    mode: REQUISITION_MODE.MAKER,
    label: 'Maker',
    hint: 'Requisitions raised by you',
    tileGroup: 'raised'
  },
  {
    mode: REQUISITION_MODE.APPROVER,
    label: 'Approver',
    hint: 'Requisitions for your review',
    tileGroup: 'review'
  }
];

export const isRequisitionMode = (value) =>
  Object.values(REQUISITION_MODE).includes(value);

export const requisitionModeOption = (mode) =>
  REQUISITION_MODE_OPTIONS.find((option) => option.mode === mode) ??
  REQUISITION_MODE_OPTIONS[0];

/**
 * The mode a dashboard status tile belongs to: the user's own requisitions
 * ('creator' scope) are Maker tiles, the approver / notified ones Approver
 * tiles. null for anything that is not a tile.
 */
export const modeOfTile = (tileKey) => {
  // Own keys only: the key comes from the URL, and `toString` must not count.
  if (!Object.prototype.hasOwnProperty.call(STATUS_SCOPE_REF, tileKey)) {
    return null;
  }
  return STATUS_SCOPE_REF[tileKey] === 'creator'
    ? REQUISITION_MODE.MAKER
    : REQUISITION_MODE.APPROVER;
};

/* ── "Me" in a GetAll request ─────────────────────────────────────────── */

// User ids are GUIDs from more than one service; don't trust their casing.
export const isSameUser = (a, b) =>
  !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();

export const USER_FILTER_KEYS = ['CreatedBy', 'ApprovedBy'];

// The side that IS the user in this mode, and the side a filter may set.
export const ownUserKey = (mode) =>
  mode === REQUISITION_MODE.APPROVER ? 'ApprovedBy' : 'CreatedBy';
export const otherUserKey = (mode) =>
  mode === REQUISITION_MODE.APPROVER ? 'CreatedBy' : 'ApprovedBy';

export const withoutUserFilters = (values) =>
  Object.fromEntries(
    Object.entries(values ?? {}).filter(
      ([key]) => !USER_FILTER_KEYS.includes(key)
    )
  );

/** `{ CreatedBy | ApprovedBy: userId, IsApprover }` for the mode. */
export const modeIdentity = (mode, userId) => ({
  [ownUserKey(mode)]: userId,
  IsApprover: mode === REQUISITION_MODE.APPROVER
});

/**
 * A filter search's values for GetAll in this mode: both user filters
 * replaced by the mode's identity, plus the other side when it names someone
 * other than the user (a value carried over from the other mode can never
 * send the user as "someone else").
 */
export const withModeIdentity = (values, mode, userId) => {
  const otherKey = otherUserKey(mode);
  const other = values?.[otherKey];

  return {
    ...withoutUserFilters(values),
    ...(other && !isSameUser(other, userId) && { [otherKey]: other }),
    ...modeIdentity(mode, userId)
  };
};
