// --- third-party packages ---
import {
  MdBlock,
  MdCloudUpload,
  MdEditNote,
  MdHourglassTop,
  MdTaskAlt,
  MdVerified
} from 'react-icons/md';

export const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };
export const LINES_QUERY_OPTIONS = {
  staleTime: Infinity,
  cacheTime: 30 * 60 * 1000
};
export const PICK_LIST_QUERY_OPTIONS = { cacheTime: 0, keepPreviousData: true };

export const LINES_PAGE_SIZE = 100;
export const PICK_PAGE_SIZE = 20;
export const AMOUNT_TOLERANCE = 0.01;
export const REMARK_MAX = 500;

export const LIST_PATH = '/topup-run-history';
export const detailsPath = (runId) => `${LIST_PATH}/${runId}/details`;

export const RUN_STATUS = {
  UPLOADED: 1,
  DRAFT: 2,
  PENDING_APPROVAL: 3,
  APPROVED: 4,
  PROCESSED: 5,
  CANCELLED: 6
};

export const BUCKET = {
  MATCHED: 1,
  MISMATCHED: 2,
  BANK_FINDING: 3,
  TOPUP_FINDING: 4,
  SUSPENSE: 5,
  PREVIOUSLY_MATCHED: 6,
  HOLD: 7
};

export const MATCH_ORIGIN = { AUTO: 1, MANUAL: 2 };

export const BUCKET_COUNT_KEYS = {
  [BUCKET.MATCHED]: 'matchedCount',
  [BUCKET.MISMATCHED]: 'mismatchedCount',
  [BUCKET.BANK_FINDING]: 'bankFindingCount',
  [BUCKET.TOPUP_FINDING]: 'topUpFindingCount',
  [BUCKET.SUSPENSE]: 'suspenseCount',
  [BUCKET.PREVIOUSLY_MATCHED]: 'previouslyMatchedCount',
  [BUCKET.HOLD]: 'holdCount'
};

export const OPEN_BUCKETS = [
  BUCKET.MISMATCHED,
  BUCKET.BANK_FINDING,
  BUCKET.TOPUP_FINDING
];

export const RUN_FIELDS = {
  runNo: 'runNo',
  topUpDateFrom: 'topUpDateFrom',
  topUpDateTo: 'topUpDateTo',
  statementDateFrom: 'statementDateFrom',
  statementDateTo: 'statementDateTo',
  topUpLineCount: 'topUpLineCount',
  bankLineCount: 'bankLineCount',
  topUpTotal: 'topUpTotal',
  bankTotal: 'bankTotal',
  openCount: 'openCount',
  voucherCount: 'voucherCount',
  reRunCount: 'reRunCount',
  submittedDate: 'submittedDate',
  reviewedDate: 'reviewedDate',
  processedDate: 'processedDate',
  cancelledDate: 'cancelledDate',
  cancelReason: 'cancelReason',
  sendBackReason: 'sendBackReason',
  remarks: 'remarks',
  files: 'files'
};

export const runField = (run, key) => run?.[RUN_FIELDS[key]];

export const statusOf = (run) => Number(run?.status);
export const isRunEditable = (run) => statusOf(run) === RUN_STATUS.DRAFT;
export const isRunUploaded = (run) => statusOf(run) === RUN_STATUS.UPLOADED;

export const bucketCount = (run, bucket) => {
  const value = run?.[BUCKET_COUNT_KEYS[bucket]];
  return typeof value === 'number' ? value : undefined;
};

export const openCountOf = (run) => {
  const value = runField(run, 'openCount');
  if (typeof value === 'number') return value;
  return OPEN_BUCKETS.reduce(
    (sum, bucket) => sum + (bucketCount(run, bucket) ?? 0),
    0
  );
};

export const pageOf = (response) => {
  const data = response?.data;
  if (Array.isArray(data))
    return { data, totalRecords: data.length, totalPages: 1 };
  return data ?? null;
};

export const itemsOf = (response) => pageOf(response)?.data ?? [];

export const toAmount = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? 0 : number;
};

export const sumAmounts = (items, pick) =>
  Math.round(
    items.reduce((total, item) => total + toAmount(pick(item)), 0) * 100
  ) / 100;

export const isWithinTolerance = (a, b) =>
  Math.abs(toAmount(a) - toAmount(b)) <= AMOUNT_TOLERANCE + 1e-9;

export const RUN_STATUS_TONE = {
  Uploaded: { color: 'var(--secondary)', icon: MdCloudUpload },
  Draft: { color: 'var(--info)', icon: MdEditNote },
  PendingApproval: {
    color: 'var(--warning)',
    icon: MdHourglassTop,
    darkText: true
  },
  Approved: { color: 'var(--primary)', icon: MdVerified },
  Processed: { color: 'var(--success)', icon: MdTaskAlt },
  Cancelled: { color: 'var(--danger)', icon: MdBlock }
};

export const runStatusToneOf = (code) =>
  RUN_STATUS_TONE[code] ?? { color: 'var(--secondary)', icon: null };

export const solidFill = (tone) =>
  tone.darkText
    ? { backgroundColor: tone.color, color: '#212529', fontWeight: 600 }
    : {
        backgroundColor: `color-mix(in srgb, ${tone.color} 60%, #000)`,
        color: '#ffffff',
        fontWeight: 600
      };

const unavailable = (reason, next = null) => ({
  available: false,
  reason,
  next
});
const AVAILABLE = Object.freeze({ available: true });

const STATUS_TEXT = {
  [RUN_STATUS.UPLOADED]: 'it has not been started yet',
  [RUN_STATUS.DRAFT]: 'it is a draft',
  [RUN_STATUS.PENDING_APPROVAL]: 'it is waiting for approval',
  [RUN_STATUS.APPROVED]: 'it is approved and waiting to be processed',
  [RUN_STATUS.PROCESSED]:
    'it is processed - vouchers are posted and nothing can change',
  [RUN_STATUS.CANCELLED]: 'it is cancelled'
};

const flagAvailability = (run, flag, verb, next) => {
  if (run?.[flag] === true) return AVAILABLE;
  return unavailable(
    `This reconciliation cannot be ${verb} now - ${STATUS_TEXT[statusOf(run)] ?? 'its status does not allow it'}.`,
    next
  );
};

export const startAvailability = (run) =>
  flagAvailability(
    run,
    'canStart',
    'started',
    'Fix the missing agents listed above, then start it.'
  );

export const rerunAvailability = (run) =>
  flagAvailability(
    run,
    'canEdit',
    're-run',
    'Only a draft can be re-run. Ask the approver to send it back first.'
  );

export const submitAvailability = (run) => {
  if (run?.canSubmit === true) return AVAILABLE;
  if (isRunEditable(run) && openCountOf(run) > 0)
    return unavailable(
      `${openCountOf(run).toLocaleString()} row${openCountOf(run) === 1 ? ' is' : 's are'} still open in Mismatched and the Findings tabs.`,
      'Match them, send statement lines to Suspense or top-ups to Hold, then send it for approval.'
    );
  return flagAvailability(run, 'canSubmit', 'sent for approval', null);
};

export const approveAvailability = (run) =>
  flagAvailability(
    run,
    'canApprove',
    'approved',
    'The user who sent it for approval cannot approve it - another user has to.'
  );

export const sendBackAvailability = (run) =>
  flagAvailability(
    run,
    'canSendBack',
    'sent back',
    'The user who sent it for approval cannot send it back - another user has to.'
  );

export const processAvailability = (run) =>
  flagAvailability(
    run,
    'canProcess',
    'processed',
    'It has to be approved first.'
  );

export const cancelAvailability = (run) =>
  flagAvailability(run, 'canCancel', 'cancelled', null);

export const failureDetailsOf = (body) => {
  const toText = (item) => {
    if (item === null || item === undefined) return null;
    if (typeof item !== 'object') return String(item);
    return item.message ?? item.reason ?? item.detail ?? JSON.stringify(item);
  };
  const modelErrors =
    body?.errors && typeof body.errors === 'object'
      ? Object.values(body.errors).flat()
      : [];
  const dataList = Array.isArray(body?.data) ? body.data : [];
  return {
    message: body?.message || body?.title || null,
    failures: [...(body?.data?.failures ?? []), ...dataList, ...modelErrors]
      .map(toText)
      .filter((text) => text && String(text).trim()),
    warnings: (body?.data?.warnings ?? []).map(toText).filter(Boolean)
  };
};
