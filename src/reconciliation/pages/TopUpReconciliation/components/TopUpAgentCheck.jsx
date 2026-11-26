// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { FaPlay } from 'react-icons/fa';
import {
  MdCheckCircle,
  MdErrorOutline,
  MdRefresh,
  MdWarningAmber
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import RunActionButton from '@reconciliation/components/RunActionButton';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { bankRunFailureAlert } from '@reconciliation/Utils/alerts';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';

// --- other modules ---
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import useRefreshTopUpRun from '../hooks/use-refresh-top-up-run.hook';
import { failureDetailsOf, startAvailability } from '../utils/topUpRun';

const GROUPS = [
  {
    key: 'missing',
    tone: 'danger',
    icon: MdErrorOutline,
    title: 'Agents not in the system',
    text: 'Create these customers with the same agency code, then check again. The reconciliation cannot start until none is missing.'
  },
  {
    key: 'inactive',
    tone: 'warning',
    icon: MdWarningAmber,
    title: 'Inactive customers',
    text: 'Activate them, or put their top-ups on Hold, before sending for approval.'
  },
  {
    key: 'notLinkedToAdvanceGl',
    tone: 'warning',
    icon: MdWarningAmber,
    title: 'Not linked to the Advance from Customer account',
    text: 'Link them, or put their top-ups on Hold, before sending for approval.'
  },
  {
    key: 'nameDifferences',
    tone: 'info',
    icon: MdWarningAmber,
    title: 'Name differs from the system',
    text: 'Confirm it is the same agent.'
  }
];

const TABLE_STYLE = { tableLayout: 'fixed', minWidth: '32rem' };

const COLUMNS = [
  { key: 'agencyCode', label: 'Agent Code', align: 'text-start', width: '20%' },
  {
    key: 'agentName',
    label: 'Name on the List',
    align: 'text-start',
    width: '35%'
  },
  {
    key: 'systemName',
    label: 'Name in the System',
    align: 'text-start',
    width: '35%'
  },
  { key: 'lineCount', label: 'Lines', align: 'text-end', width: '10%' }
];

const AgentGroup = ({ group, agents }) => {
  const Icon = group.icon;
  return (
    <div className="rounded py-2 px-3 mb-2" style={noteStyle(group.tone)}>
      <div className="d-flex align-items-start gap-2 mb-2">
        <Icon
          className="flex-shrink-0 mt-1"
          size={18}
          color={`var(--${group.tone})`}
        />
        <div>
          <div className="fw-bold">
            {group.title} ({agents.length.toLocaleString()})
          </div>
          <div className="fs-12">{group.text}</div>
        </div>
      </div>
      <div className="table-responsive">
        <table className="table table-sm mb-0 fs-12" style={TABLE_STYLE}>
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  className={`fs-12 fw-bold ${column.align}`}
                  style={{ width: column.width }}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agents.map((agent, index) => (
              <tr key={`${agent?.agencyCode}-${index}`}>
                {COLUMNS.map((column) => (
                  <td key={column.key} className={column.align}>
                    {agent?.[column.key] || '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TopUpAgentCheck = ({ run }) => {
  const runId = run?.id;
  const navigate = useNavigate();
  const refreshRun = useRefreshTopUpRun(runId);
  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const { data, isFetching, refetch } = useGET(
    `${API.TOPUP_RUN_VALIDATE_AGENTS}/${runId}`,
    null,
    Boolean(runId)
  );
  const check = data?.data ?? null;

  const { mutate: start, isLoading: starting } = usePost(
    `${API.TOPUP_RUN_START}/${runId}`,
    (message) => {
      notifySuccess(message || 'Reconciliation started');
      refreshRun();
    },
    (error) => {
      refetch();
      bankRunFailureAlert(failureDetailsOf(error?.response?.data));
    }
  );

  useLoadingSwal(starting, 'Starting Reconciliation');

  const availability = (() => {
    if (check && check.isSettingConfigured === false)
      return {
        available: false,
        reason:
          'The accounts and the voucher category are not set for this branch.',
        next: 'Save them on Top-up Reconciliation Settings first.'
      };
    if (check && check.canStart === false)
      return {
        available: false,
        reason: `${(check.missing ?? []).length.toLocaleString()} agent(s) on the top-up list are not in the system.`,
        next: 'Create those customers with the same agency code, then check the agents again.'
      };
    return startAvailability(run);
  })();

  const handleStart = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Start the reconciliation?',
      text: 'Every accepted top-up and deposit line is sorted into the tabs. Nothing is posted until the reconciliation is processed.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, start it',
      cancelButtonText: 'Cancel'
    });
    if (isConfirmed) start();
  };

  const groups = GROUPS.map((group) => ({
    group,
    agents: Array.isArray(check?.[group.key]) ? check[group.key] : []
  })).filter(({ agents }) => agents.length);

  return (
    <div className="mt-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <h5 className="mb-0">Agent Check</h5>
        <div className="d-flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            disabled={isFetching}
            onClick={() => refetch()}>
            <MdRefresh className="me-1" size="1.1em" />
            Check Again
          </Button>
          {hasRunPermission && (
            <RunActionButton
              availability={availability}
              label="Start Reconciliation"
              testId="topup-run-start"
              busyLabel="Starting..."
              icon={FaPlay}
              variant="primary"
              size="sm"
              title="Sort every line into the tabs"
              busy={starting || isFetching}
              onClick={handleStart}
            />
          )}
        </div>
      </div>

      {isFetching && !check && <Loading />}

      {check?.isSettingConfigured === false && (
        <div
          className="rounded py-2 px-3 mb-2 d-flex flex-wrap align-items-center justify-content-between gap-2"
          style={noteStyle('danger')}>
          <span className="fw-semibold">
            The accounts and the voucher category are not set for this branch.
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline-primary"
            onClick={() => navigate('/topup-reconciliation-settings')}>
            Open Settings
          </Button>
        </div>
      )}

      {check && !groups.length && check.isSettingConfigured !== false && (
        <div
          className="rounded py-2 px-3 d-flex align-items-center gap-2"
          style={noteStyle('success')}>
          <MdCheckCircle size={18} color="var(--success)" />
          Every agent on the top-up list is in the system.
        </div>
      )}

      {groups.map(({ group, agents }) => (
        <AgentGroup key={group.key} group={group} agents={agents} />
      ))}
    </div>
  );
};

export default TopUpAgentCheck;
