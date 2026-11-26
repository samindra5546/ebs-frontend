// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Nav } from 'react-bootstrap';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import useRefreshTopUpRun from '../hooks/use-refresh-top-up-run.hook';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import {
  BUCKET,
  OPEN_BUCKETS,
  RUN_STATUS,
  bucketCount,
  isRunEditable,
  openCountOf,
  statusOf
} from '../utils/topUpRun';
import TopUpRowsTable from './TopUpRowsTable';
import TopUpRuleNote from './TopUpRuleNote';
import TopUpSummary from './TopUpSummary';
import TopUpUploadedLines from './TopUpUploadedLines';

const SUMMARY_TAB = 'summary';
const UPLOADED_TAB = 'uploaded';

const TAB_STRIP_STYLE = {
  flexWrap: 'nowrap',
  overflowX: 'auto',
  overflowY: 'hidden'
};
const TAB_ITEM_STYLE = { flexShrink: 0 };
const TAB_LINK_STYLE = { whiteSpace: 'nowrap' };

const agree = (label) => ({ label, tone: 'agree' });
const differ = (label) => ({ label, tone: 'differ' });
const neutral = (label) => ({ label, tone: 'neutral' });

const BUCKET_RULES = {
  [BUCKET.MATCHED]: {
    terms: [
      agree('Reference same'),
      agree('Top-up amount = statement deposit')
    ],
    meaning:
      'The top-up and the statement deposit agree within 0.01. Posts Dr Bank / Cr Advance from Customer.'
  },
  [BUCKET.MISMATCHED]: {
    terms: [agree('Reference same'), differ('Amount differs')],
    meaning:
      'The reference was found on both sides, but the amounts do not agree. Match it differently, or Hold the row.'
  },
  [BUCKET.BANK_FINDING]: {
    terms: [
      agree('Statement deposit exists'),
      differ('Reference not on the top-up list')
    ],
    meaning:
      'The bank shows a deposit no top-up explains. Match it with a top-up, or send it to Suspense.'
  },
  [BUCKET.TOPUP_FINDING]: {
    terms: [
      agree('Accepted top-up exists'),
      differ('Reference not on any statement')
    ],
    meaning:
      'A top-up no deposit explains. Match it with a statement line, or send it to Hold.'
  },
  [BUCKET.SUSPENSE]: {
    terms: [neutral('Sent by a person')],
    meaning:
      'Statement lines parked in Suspense. Posts Dr Bank / Cr Suspense; offered again in later reconciliations.'
  },
  [BUCKET.FOUND_TO_MATCH]: {
    terms: [agree('Reference matched'), agree('Found in earlier Suspension')],
    meaning:
      'The approved top-up is not in this bank statement. The system searches earlier runs for Suspension credits with the same reference. One top-up can match one or more suspension rows whose total equals the top-up amount.',
    voucher: [
      { side: 'Dr', account: 'Top-up Suspense' },
      {
        side: 'Cr',
        account:
          'Advance from Customer \u203a agent sub-ledger (e.g. ASIM Travels)'
      }
    ]
  },
  [BUCKET.HOLD]: {
    terms: [neutral('Sent by a person')],
    meaning:
      'Top-ups put on Hold. No voucher is posted; they are offered again in later reconciliations.'
  }
};

const lockedNoteOf = (run) => {
  const status = statusOf(run);
  if (status === RUN_STATUS.PENDING_APPROVAL)
    return 'Waiting for approval - rows are locked';
  if (status === RUN_STATUS.APPROVED) return 'Approved - rows are locked';
  if (status === RUN_STATUS.PROCESSED) return 'Processed - read only';
  if (status === RUN_STATUS.CANCELLED) return 'Cancelled - read only';
  return null;
};

const TopUpBucketTabs = ({ run }) => {
  const runId = run?.id;
  const refreshRun = useRefreshTopUpRun(runId);
  const { items: bucketItems, names: bucketNames } = useTopUpEnum(
    'Buckets',
    Boolean(run)
  );
  const { hasPermission: hasResolvePermission } = useAccessPermission(
    AccountingComponentCode.ResolveReconciliation
  );

  const canResolve =
    hasResolvePermission && isRunEditable(run) && run?.canEdit !== false;
  const isReadOnly = statusOf(run) === RUN_STATUS.PROCESSED;

  const tabs = useMemo(() => {
    const bucketTabs = bucketItems
      .map((item) => ({
        key: String(item.value),
        bucket: Number(item.value),
        label: item.name,
        count: bucketCount(run, Number(item.value))
      }))
      .filter((tab) => !(isReadOnly && OPEN_BUCKETS.includes(tab.bucket)));
    return [
      ...bucketTabs,
      { key: SUMMARY_TAB, label: 'Summary' },
      { key: UPLOADED_TAB, label: 'Uploaded Lines' }
    ];
  }, [bucketItems, run, isReadOnly]);

  const [selectedTab, setSelectedTab] = useState(null);
  const activeTab = tabs.some((tab) => tab.key === selectedTab)
    ? selectedTab
    : tabs[0]?.key;
  const activeBucketTab = tabs.find(
    (tab) => tab.key === activeTab && tab.bucket
  );

  if (!bucketItems.length) return null;

  const openCount = openCountOf(run);
  const lockedNote = lockedNoteOf(run);

  return (
    <div className="mt-4">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <h5 className="mb-0">Reconciliation Lines</h5>
        {isRunEditable(run) && (
          <span
            className={`badge ${openCount > 0 ? 'bg-danger' : 'bg-success'} text-white`}>
            {openCount > 0
              ? `${openCount.toLocaleString()} open`
              : 'Nothing open'}
          </span>
        )}
        {lockedNote && (
          <span className="badge bg-secondary text-white">{lockedNote}</span>
        )}
      </div>

      <Nav
        variant="tabs"
        style={TAB_STRIP_STYLE}
        activeKey={activeTab ?? ''}
        onSelect={(key) => key && setSelectedTab(key)}>
        {tabs.map((tab) => (
          <Nav.Item key={tab.key} style={TAB_ITEM_STYLE}>
            <Nav.Link
              eventKey={tab.key}
              style={TAB_LINK_STYLE}
              data-testid={`topup-tab-${tab.key}`}>
              {tab.label}
              {typeof tab.count === 'number' && (
                <span
                  className={`badge ms-2 ${tab.count > 0 && OPEN_BUCKETS.includes(tab.bucket) ? 'bg-danger' : 'bg-secondary'}`}>
                  {tab.count.toLocaleString()}
                </span>
              )}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      <div className="pt-3">
        {activeBucketTab && (
          <>
            <TopUpRuleNote rule={BUCKET_RULES[activeBucketTab.bucket]} />
            <TopUpRowsTable
              key={activeBucketTab.key}
              runId={runId}
              bucket={activeBucketTab.bucket}
              bucketLabel={activeBucketTab.label}
              canResolve={canResolve}
              onChanged={refreshRun}
            />
          </>
        )}
        {activeTab === SUMMARY_TAB && (
          <TopUpSummary runId={runId} bucketNames={bucketNames} />
        )}
        {activeTab === UPLOADED_TAB && <TopUpUploadedLines run={run} />}
      </div>
    </div>
  );
};

export default TopUpBucketTabs;
