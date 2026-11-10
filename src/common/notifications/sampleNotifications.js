/**
 * DEV-ONLY sample data, shown when `npm run dev` talks to a server without the
 * inbox endpoints. Loaded through a dynamic import behind `import.meta.env.DEV`
 * in NotificationProvider, so it never reaches a production bundle.
 *
 * Every row is in the backend's own wire shape (NotificationInboxItemDto,
 * docs/notification_hub.md) and goes through notificationAdapter.js exactly
 * like a real one:
 * - `area` 9 is live today (AccountingTemplateReminder);
 * - the other kinds do not exist on the backend yet, so they carry `areaName`
 *   (requested) with made-up area numbers;
 * - `deliveredAt` is server wall-clock time in UTC+6 WITHOUT an offset, as the
 *   backend sends it today;
 * - `priority`, `branchName`, `referenceCode` are requested fields; real rows
 *   lack them and fall back (type default, the user's branches, nothing).
 * Ids are fake: pages that load a record by id show their own empty state.
 */
const SERVER_OFFSET_MS = 6 * 60 * 60 * 1000;

// UTC+6 wall clock, no offset: "2026-11-10T14:30:00".
const serverTime = (minutesAgo = 0) =>
  new Date(Date.now() - minutesAgo * 60 * 1000 + SERVER_OFFSET_MS)
    .toISOString()
    .slice(0, 19);

const guid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;

const row = (overrides) => ({
  notificationId: guid(9000 + Number(overrides.idSeed ?? 0)),
  branchId: null,
  isRead: false,
  readAt: null,
  ...overrides
});

export const buildSampleNotifications = () => [
  row({
    id: 'sample-1',
    idSeed: 1,
    area: 101,
    areaName: 'RequisitionApprovalRequested',
    priority: 'high',
    referenceId: guid(142),
    referenceCode: 'REQ-2026-0142',
    branchName: 'Dhaka HQ',
    title: 'Requisition waiting for your approval',
    message:
      'REQ-2026-0142 - Office supplies for Q4 (BDT 45,000) was sent to you for approval by Rahim Uddin.',
    deliveredAt: serverTime(4)
  }),
  row({
    id: 'sample-2',
    idSeed: 2,
    area: 9,
    referenceId: guid(77),
    title: 'Reminder: post the "Monthly office rent" voucher',
    message:
      'The voucher from template "Monthly office rent" is due today. Open it to review and post.',
    deliveredAt: serverTime(38)
  }),
  row({
    id: 'sample-3',
    idSeed: 3,
    area: 102,
    areaName: 'VoucherUnpostedThreshold',
    branchName: 'Dhaka HQ',
    title: '57 vouchers are waiting to be posted',
    message:
      'Dhaka HQ has 57 unposted vouchers, above the limit of 50. Post them from the voucher list.',
    deliveredAt: serverTime(95)
  }),
  row({
    id: 'sample-4',
    idSeed: 4,
    area: 103,
    areaName: 'RequisitionSentBack',
    priority: 'normal',
    referenceId: guid(131),
    referenceCode: 'REQ-2026-0131',
    branchName: 'Dhaka HQ',
    title: 'Requisition sent back to you',
    message:
      'REQ-2026-0131 was sent back by Nusrat Jahan: "Attach the vendor quotation and resubmit."',
    deliveredAt: serverTime(150)
  }),
  row({
    id: 'sample-5',
    idSeed: 5,
    area: 104,
    areaName: 'BankReconciliationUnresolved',
    referenceId: guid(87),
    referenceCode: 'BR-0087',
    branchName: 'Chattogram',
    title: '12 items still unresolved in your reconciliation run',
    message:
      'Run BR-0087 (City Bank - 1102...4471, October 2026) finished 2 days ago with 12 unresolved items.',
    deliveredAt: serverTime(60 * 26)
  }),
  row({
    id: 'sample-6',
    idSeed: 6,
    area: 105,
    areaName: 'AssetAssigned',
    priority: 'low',
    referenceId: guid(7),
    referenceCode: 'AST-001-0007',
    branchName: 'Dhaka HQ',
    title: 'An asset was assigned to you',
    message: 'Apple MacBook Pro 14" (AST-001-0007) is now allocated to you.',
    isRead: true,
    readAt: serverTime(60 * 49),
    deliveredAt: serverTime(60 * 50)
  }),
  row({
    id: 'sample-7',
    idSeed: 7,
    area: 106,
    areaName: 'VoucherRejected',
    referenceId: guid(34),
    referenceCode: 'JV-2026-11-0034',
    branchName: 'Dhaka HQ',
    title: 'Voucher rejected',
    message:
      'JV-2026-11-0034 was rejected by the checker: "Wrong cost centre on line 2."',
    isRead: true,
    readAt: serverTime(60 * 70),
    deliveredAt: serverTime(60 * 75)
  })
];

// Delivered after load through the same path as a real hub push: the first
// is today's real kind (template reminder, normal -> toast), the second a high
// priority one (-> the interactive dialog).
const buildTemplateReminderArrival = () =>
  row({
    id: `sample-live-template-${Date.now()}`,
    area: 9,
    referenceId: guid(78),
    title: 'Reminder: post the "Utility bills" voucher',
    message:
      'The voucher from template "Utility bills" is due today. Open it to review and post.',
    deliveredAt: serverTime(0)
  });

const buildRequisitionArrival = () =>
  row({
    id: `sample-live-requisition-${Date.now()}`,
    area: 101,
    areaName: 'RequisitionApprovalRequested',
    priority: 'high',
    referenceId: guid(150),
    referenceCode: 'REQ-2026-0150',
    branchName: 'Dhaka HQ',
    title: 'Urgent requisition waiting for your approval',
    message:
      'REQ-2026-0150 - Laptop replacement (BDT 1,20,000) was sent to you by Farhana Akter. Required by tomorrow.',
    deliveredAt: serverTime(0)
  });

export const SAMPLE_ARRIVALS = [
  { afterMs: 8000, build: buildTemplateReminderArrival },
  { afterMs: 16000, build: buildRequisitionArrival }
];
