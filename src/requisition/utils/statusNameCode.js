export const STATUS_NAME_REF = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  sentBack: 'Sent Back',
  sendForApproval: 'Sent For Approval',
  drafted: 'Drafted',
  notified: 'Notified',
  all: 'All'
};

export const STATUS_CODE_REF = {
  pending: 1,
  approved: 2,
  rejected: 3,
  sentBack: 4,
  sendForApproval: 5,
  notified: 5,
  drafted: 6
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
  all: 'primary'
};
