// --- third-party packages ---
import { useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { MdCancel, MdExpandMore, MdReplay, MdUndo } from 'react-icons/md';
import Swal from 'sweetalert2';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import RunActionButton from '@reconciliation/components/RunActionButton';
import usePost from '@reconciliation/hooks/use-post.hook';
import { bankRunFailureAlert } from '@reconciliation/Utils/alerts';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import { formatAmount, formatCount, isBlank } from '../utils/topUpDisplay';
import useRefreshTopUpRun from '../hooks/use-refresh-top-up-run.hook';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import {
  RUN_STATUS,
  cancelAvailability,
  failureDetailsOf,
  openCountOf,
  rerunAvailability,
  runField,
  statusOf,
  toAmount
} from '../utils/topUpRun';
import TopUpLogButton from './TopUpLogButton';
import TopUpReasonModal from './TopUpReasonModal';
import { TopUpRunStatusBar, TopUpStatusPill } from './TopUpRunStatus';

const PANEL_STYLE = {
  backgroundColor: 'var(--card-bg)',
  border: '1px solid var(--border-color)',
  color: 'var(--text-main)'
};

export const periodText = (from, to) =>
  [from, to]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join(' to ');

export const runLabelOf = (run) =>
  [
    runField(run, 'runNo'),
    periodText(runField(run, 'topUpDateFrom'), runField(run, 'topUpDateTo')) &&
      `Top-up ${periodText(runField(run, 'topUpDateFrom'), runField(run, 'topUpDateTo'))}`,
    periodText(
      runField(run, 'statementDateFrom'),
      runField(run, 'statementDateTo')
    ) &&
      `Statement ${periodText(runField(run, 'statementDateFrom'), runField(run, 'statementDateTo'))}`
  ]
    .filter(Boolean)
    .join(' · ');

const Fact = ({ label, children }) => (
  <div className="col-6 col-md-4 col-xl-3">
    <div className="text-muted fs-12">{label}</div>
    <div className="fw-semibold text-break">{children || '-'}</div>
  </div>
);

const Notice = ({ tone, icon: Icon, title, children }) => (
  <div
    className="d-flex align-items-start gap-2 rounded px-3 py-2 mb-3"
    style={{ ...PANEL_STYLE, borderLeft: `0.25rem solid var(--${tone})` }}
    role="status">
    <Icon
      size="1.25rem"
      aria-hidden="true"
      style={{ color: `var(--${tone})`, flexShrink: 0 }}
    />
    <div style={{ minWidth: 0 }}>
      <div className="fw-semibold">{title}</div>
      <div className="fs-12 text-break">{children}</div>
    </div>
  </div>
);

const RunDetailsPanel = ({ run, fileTypeNames }) => {
  const [open, setOpen] = useState(false);
  const files = Array.isArray(runField(run, 'files'))
    ? runField(run, 'files')
    : [];

  return (
    <div className="rounded mt-2 overflow-hidden" style={PANEL_STYLE}>
      <button
        type="button"
        className="d-flex w-100 align-items-center justify-content-between px-3 py-2 border-0 bg-transparent"
        style={{ color: 'var(--text-main)' }}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}>
        <span className="fw-semibold">Run Details</span>
        <MdExpandMore
          size="1.4rem"
          aria-hidden="true"
          style={{
            transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : 'none'
          }}
        />
      </button>
      <Collapse in={open}>
        <div>
          <div className="px-3 pt-2 pb-3">
            <div className="row g-2 mx-0">
              <Fact label="Created At">
                {formatDateWithTime12H(run?.createdDate)}
              </Fact>
              <Fact label="Sent for Approval">
                {formatDateWithTime12H(runField(run, 'submittedDate')) ||
                  'Not sent'}
              </Fact>
              <Fact label="Reviewed">
                {formatDateWithTime12H(runField(run, 'reviewedDate')) ||
                  'Not reviewed'}
              </Fact>
              <Fact label="Processed">
                {formatDateWithTime12H(runField(run, 'processedDate')) ||
                  'Not processed'}
              </Fact>
              <Fact label="Re-runs">
                {formatCount(runField(run, 'reRunCount'))}
              </Fact>
              <Fact label="Vouchers">
                {formatCount(runField(run, 'voucherCount'))}
              </Fact>
              <Fact label="Remarks">{runField(run, 'remarks')}</Fact>
            </div>

            {files.length > 0 && (
              <div className="table-responsive mt-3">
                <table className="table table-sm table-bordered mb-0 fs-12">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Type</th>
                      <th>Bank / MFS</th>
                      <th>Period</th>
                      <th className="text-end">Rows Stored</th>
                      <th className="text-end">Taking Part</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file, index) => (
                      <tr key={file?.id ?? index}>
                        <td className="text-break">{file?.fileName}</td>
                        <td>
                          {fileTypeNames.get(String(file?.fileType)) ??
                            file?.fileType}
                        </td>
                        <td>
                          {[file?.bankName, file?.bankAccountNo]
                            .filter(Boolean)
                            .join(' · ') || '-'}
                        </td>
                        <td className="text-nowrap">
                          {periodText(file?.dateFrom, file?.dateTo) || '-'}
                        </td>
                        <td className="text-end">
                          {formatCount(file?.totalLinesImported)}
                        </td>
                        <td className="text-end">
                          {formatCount(file?.depositLineCount)}
                        </td>
                        <td className="text-end text-nowrap">
                          {formatAmount(file?.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Collapse>
    </div>
  );
};

const TopUpRunCard = ({ run, actions, onCancelled, className = 'p-3' }) => {
  const runId = run?.id;
  const {
    items: statusItems,
    names: statusNames,
    codes: statusCodes
  } = useTopUpEnum('RunStatuses', Boolean(run));
  const { names: fileTypeNames } = useTopUpEnum('FileTypes', Boolean(run));
  const refreshRun = useRefreshTopUpRun(runId);

  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const [cancelling, setCancelling] = useState(false);

  const { mutate: rerun, isLoading: rerunning } = usePost(
    `${API.TOPUP_RUN_RERUN}/${runId}`,
    (message) => {
      notifySuccess(message || 'Reconciliation re-run');
      refreshRun();
    },
    (error) => bankRunFailureAlert(failureDetailsOf(error?.response?.data))
  );

  useLoadingSwal(rerunning, 'Re-running Reconciliation');

  if (!run) return null;

  const runLabel = runLabelOf(run);
  const status = statusOf(run);
  const topUpTotal = runField(run, 'topUpTotal');
  const bankTotal = runField(run, 'bankTotal');
  const difference =
    isBlank(topUpTotal) || isBlank(bankTotal)
      ? null
      : Math.round((toAmount(topUpTotal) - toAmount(bankTotal)) * 100) / 100;
  const openCount = openCountOf(run);

  const handleRerun = async () => {
    const { isConfirmed } = await Swal.fire({
      title: 'Re-run the reconciliation?',
      text: 'The lines are matched again automatically. Your manual decisions are kept.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, re-run it',
      cancelButtonText: 'Cancel'
    });
    if (isConfirmed) rerun();
  };

  return (
    <div
      className={className}
      style={{
        border: '1px solid var(--primary)',
        borderRadius: '0.65rem',
        backgroundColor: 'var(--rgba-primary-1)'
      }}>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
            <h5 className="mb-0">Reconciliation Summary</h5>
            {statusItems.length ? (
              <TopUpRunStatusBar statuses={statusItems} current={run?.status} />
            ) : (
              <TopUpStatusPill
                code={statusCodes.get(String(run?.status))}
                name={statusNames.get(String(run?.status))}
              />
            )}
            {status >= RUN_STATUS.DRAFT && status !== RUN_STATUS.CANCELLED && (
              <span
                className={`badge ${openCount > 0 ? 'bg-danger' : 'bg-success'} text-white`}>
                {openCount > 0
                  ? `${openCount.toLocaleString()} open`
                  : 'Nothing open'}
              </span>
            )}
          </div>
          <div className="text-muted fs-12">{runLabel}</div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {actions}
          <TopUpLogButton runId={runId} subtitle={runLabel} />
          {hasRunPermission && status !== RUN_STATUS.UPLOADED && (
            <RunActionButton
              availability={rerunAvailability(run)}
              label="Re-Run"
              testId="topup-run-rerun"
              busyLabel="Re-running..."
              icon={MdReplay}
              variant="outline-primary"
              size="sm"
              title="Match the lines again, keeping the manual decisions"
              busy={rerunning}
              onClick={handleRerun}
            />
          )}
          {hasRunPermission && onCancelled && (
            <RunActionButton
              availability={cancelAvailability(run)}
              label="Cancel"
              testId="topup-run-cancel"
              icon={MdCancel}
              variant="outline-danger"
              size="sm"
              title="Cancel this reconciliation and release its files"
              onClick={() => setCancelling(true)}
            />
          )}
        </div>
      </div>

      {runField(run, 'sendBackReason') && status === RUN_STATUS.DRAFT && (
        <Notice tone="danger" icon={MdUndo} title="Sent back by the reviewer">
          {runField(run, 'sendBackReason')}
        </Notice>
      )}
      {status === RUN_STATUS.CANCELLED && (
        <Notice tone="danger" icon={MdCancel} title="Cancelled">
          {[
            formatDateWithTime12H(runField(run, 'cancelledDate')),
            runField(run, 'cancelReason')
          ]
            .filter(Boolean)
            .join(' · ') || 'This reconciliation was cancelled.'}
        </Notice>
      )}

      <div className="row g-3 mx-0 pb-3 rounded" style={PANEL_STYLE}>
        <div className="col-6 col-md-3">
          <div className="fs-12 fw-bold">Total Approved Top-up</div>
          <div className="fs-6">{formatAmount(topUpTotal)}</div>
          <div className="text-muted fs-12">
            {formatCount(runField(run, 'topUpLineCount'))} lines
            {!isBlank(runField(run, 'topUpRequestedTotal')) &&
              ` · Requested ${amountFormatter(runField(run, 'topUpRequestedTotal'))}`}
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="fs-12 fw-bold">Statement Deposit Total</div>
          <div className="fs-6">{formatAmount(bankTotal)}</div>
          <div className="text-muted fs-12">
            {formatCount(runField(run, 'bankLineCount'))} lines
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="fs-12 fw-bold">Difference</div>
          <div
            className={`fs-5 fw-bold ${difference === 0 ? 'text-success' : 'text-danger'}`}>
            {formatAmount(difference)}
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="fs-12 fw-bold">Vouchers</div>
          <div className="fs-6">
            {formatCount(runField(run, 'voucherCount'))}
          </div>
        </div>
      </div>

      <RunDetailsPanel run={run} fileTypeNames={fileTypeNames} />

      {cancelling && (
        <TopUpReasonModal
          title="Cancel Top-up Reconciliation"
          endpoint={API.TOPUP_WORKFLOW_CANCEL}
          buildPayload={(reason) => ({ runId, reason })}
          submitLabel="Cancel Reconciliation"
          busyLabel="Cancelling..."
          dismissLabel="Keep It"
          submitVariant="danger"
          placeholder="Why is this reconciliation being cancelled?"
          successFallback="Reconciliation cancelled"
          failureFallback="The reconciliation could not be cancelled."
          onClose={() => setCancelling(false)}
          onDone={() => {
            refreshRun();
            onCancelled?.();
          }}>
          {`${runLabel || 'This reconciliation'} will be cancelled. Its files are released, so the same top-up list and statements can be uploaded again.`}
        </TopUpReasonModal>
      )}
    </div>
  );
};

export default TopUpRunCard;
