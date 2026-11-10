/**
 * DEV-ONLY sample data, so the bell can be reviewed before the backend exists.
 * Loaded through a dynamic import behind NOTIFICATION_SAMPLE_MODE, which is
 * `false` in a production build, so this file never ships.
 *
 * Shapes follow the agreed notification contract exactly; ids are fake, so
 * pages that load a record by id will show their own "not found" state.
 */
const minutesAgo = (minutes) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

export const buildSampleNotifications = () => [
  {
    id: 'sample-1',
    priority: 'high',
    type: 'requisition.approval_requested',
    module: 'requisition',
    severity: 'info',
    title: 'Requisition waiting for your approval',
    message:
      'REQ-2026-0142 - Office supplies for Q4 (BDT 45,000) was sent to you for approval by Rahim Uddin.',
    referenceType: 'Requisition',
    referenceId: '00000000-0000-0000-0000-000000000142',
    referenceCode: 'REQ-2026-0142',
    branchName: 'Dhaka HQ',
    actorName: 'Rahim Uddin',
    groupKey: null,
    data: { stage: 2, amount: 45000 },
    createdAt: minutesAgo(4),
    readAt: null
  },
  {
    id: 'sample-2',
    priority: 'normal',
    type: 'voucher.unposted_threshold',
    module: 'accounting',
    severity: 'warning',
    title: '57 vouchers are waiting to be posted',
    message:
      'Dhaka HQ has 57 unposted vouchers, above the limit of 50. Post them from the voucher list.',
    referenceType: null,
    referenceId: null,
    referenceCode: null,
    branchName: 'Dhaka HQ',
    actorName: null,
    groupKey: 'voucher.unposted_threshold:sample-user:dhaka',
    data: { count: 57, threshold: 50 },
    createdAt: minutesAgo(38),
    readAt: null
  },
  {
    id: 'sample-3',
    priority: 'normal',
    type: 'requisition.sent_back',
    module: 'requisition',
    severity: 'warning',
    title: 'Requisition sent back to you',
    message:
      'REQ-2026-0131 was sent back by Nusrat Jahan: "Attach the vendor quotation and resubmit."',
    referenceType: 'Requisition',
    referenceId: '00000000-0000-0000-0000-000000000131',
    referenceCode: 'REQ-2026-0131',
    branchName: 'Dhaka HQ',
    actorName: 'Nusrat Jahan',
    groupKey: null,
    data: null,
    createdAt: minutesAgo(95),
    readAt: null
  },
  {
    id: 'sample-4',
    priority: 'normal',
    type: 'bank_reconciliation.unresolved_items',
    module: 'reconciliation',
    severity: 'warning',
    title: '12 items still unresolved in your reconciliation run',
    message:
      'Run BR-0087 (City Bank - 1102...4471, October 2026) finished 2 days ago with 12 unresolved items.',
    referenceType: 'BankReconciliationRun',
    referenceId: '00000000-0000-0000-0000-000000000087',
    referenceCode: 'BR-0087',
    branchName: 'Chattogram',
    actorName: null,
    groupKey: 'bank_reconciliation.unresolved_items:BR-0087',
    data: { unresolvedCount: 12 },
    createdAt: minutesAgo(60 * 26),
    readAt: null
  },
  {
    id: 'sample-5',
    priority: 'low',
    type: 'asset.assigned',
    module: 'asset',
    severity: 'success',
    title: 'An asset was assigned to you',
    message: 'Apple MacBook Pro 14" (AST-001-0007) is now allocated to you.',
    referenceType: 'AssetAllocation',
    referenceId: '00000000-0000-0000-0000-000000000007',
    referenceCode: 'AST-001-0007',
    branchName: 'Dhaka HQ',
    actorName: 'Admin',
    groupKey: null,
    data: null,
    createdAt: minutesAgo(60 * 50),
    readAt: minutesAgo(60 * 49)
  },
  {
    id: 'sample-6',
    priority: 'high',
    type: 'voucher.rejected',
    module: 'accounting',
    severity: 'error',
    title: 'Voucher rejected',
    message:
      'JV-2026-11-0034 was rejected by the checker: "Wrong cost centre on line 2."',
    referenceType: 'Voucher',
    referenceId: '00000000-0000-0000-0000-000000000034',
    referenceCode: 'JV-2026-11-0034',
    branchName: 'Dhaka HQ',
    actorName: 'Kamal Hossain',
    groupKey: null,
    data: null,
    createdAt: minutesAgo(60 * 75),
    readAt: minutesAgo(60 * 70)
  }
];

// Delivered after load through the same path as a real hub push: the first
// shows a toast (normal), the second the interactive dialog (high).
const buildVoucherArrival = () => ({
  id: `sample-live-voucher-${Date.now()}`,
  type: 'voucher.approval_requested',
  module: 'accounting',
  priority: 'normal',
  severity: 'info',
  title: '3 vouchers are waiting for your approval',
  message:
    'JV-2026-11-0041 to JV-2026-11-0043 were submitted by Kamal Hossain.',
  referenceType: 'Voucher',
  referenceId: null,
  referenceCode: null,
  branchName: 'Dhaka HQ',
  actorName: 'Kamal Hossain',
  groupKey: null,
  data: { count: 3 },
  createdAt: new Date().toISOString(),
  readAt: null
});

const buildRequisitionArrival = () => ({
  id: `sample-live-requisition-${Date.now()}`,
  type: 'requisition.approval_requested',
  module: 'requisition',
  priority: 'high',
  severity: 'warning',
  title: 'Urgent requisition waiting for your approval',
  message:
    'REQ-2026-0150 - Laptop replacement (BDT 1,20,000) was sent to you by Farhana Akter. Required by tomorrow.',
  referenceType: 'Requisition',
  referenceId: '00000000-0000-0000-0000-000000000150',
  referenceCode: 'REQ-2026-0150',
  branchName: 'Dhaka HQ',
  actorName: 'Farhana Akter',
  groupKey: null,
  data: null,
  createdAt: new Date().toISOString(),
  readAt: null
});

export const SAMPLE_ARRIVALS = [
  { afterMs: 8000, build: buildVoucherArrival },
  { afterMs: 16000, build: buildRequisitionArrival }
];
