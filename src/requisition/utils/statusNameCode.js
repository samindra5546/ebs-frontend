export const STATUS_NAME_REF = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  sentBack: 'Sent Back',
  sendForApproval: 'Sent For Approval',
  drafted: 'Drafted',
  notified: 'Notified',
  all: 'All',
  // Status-count keys of the dashboard tiles.
  pendingForMe: 'Pending',
  notifiedToMe: 'Notified',
  approvedByMe: 'Approved',
  rejectedByMe: 'Rejected',
  sentBackByMe: 'Sent Back',
  approvedByOthers: 'Approved',
  rejectedByOthers: 'Rejected',
  sentBackByOthers: 'Sent Back'
};

export const STATUS_CODE_REF = {
  pending: 1,
  approved: 2,
  rejected: 3,
  sentBack: 4,
  sendForApproval: 5,
  notified: 5,
  drafted: 6,
  pendingForMe: 5,
  notifiedToMe: 5,
  approvedByMe: 2,
  rejectedByMe: 3,
  sentBackByMe: 4,
  approvedByOthers: 2,
  rejectedByOthers: 3,
  sentBackByOthers: 4
};

// Whose requisitions a dashboard tile lists: 'approver' = ones the viewer
// approves (ApprovedBy), 'notified' = ones they are notified on (NotifyTo),
// 'creator' = ones they created (CreatedBy).
export const STATUS_SCOPE_REF = {
  pendingForMe: 'approver',
  notifiedToMe: 'notified',
  approvedByMe: 'approver',
  rejectedByMe: 'approver',
  sentBackByMe: 'approver',
  sendForApproval: 'creator',
  drafted: 'creator',
  approvedByOthers: 'creator',
  rejectedByOthers: 'creator',
  sentBackByOthers: 'creator'
};

// Colour of each status, shared by the dashboard tiles and the list's Status
// chips so the two always match. Orange marks the two that wait on the viewer:
// approvals pending on them, and their requisitions sent back.
export const STATUS_TONE_REF = {
  pending: 'orange',
  notified: 'blue',
  sendForApproval: 'purple',
  drafted: 'neutral',
  approved: 'green',
  sentBack: 'orange',
  rejected: 'red',
  all: 'primary',
  pendingForMe: 'orange',
  notifiedToMe: 'blue',
  approvedByMe: 'green',
  rejectedByMe: 'red',
  sentBackByMe: 'orange',
  approvedByOthers: 'green',
  rejectedByOthers: 'red',
  sentBackByOthers: 'orange'
};
