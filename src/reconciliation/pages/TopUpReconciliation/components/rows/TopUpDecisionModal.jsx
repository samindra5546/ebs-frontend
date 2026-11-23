// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';

// --- local ---
import TopUpReasonModal from '../TopUpReasonModal';

const DECISIONS = {
  suspend: {
    title: 'Send to Suspense',
    endpoint: API.TOPUP_RUN_SUSPEND,
    payload: (runId, decision, remark) => ({
      runId,
      bankLineIds: decision.ids,
      remark
    }),
    submitLabel: 'Send to Suspense',
    text: 'The statement line(s) go to Suspense: Dr Bank / Cr Suspense on Process. They are offered again in later reconciliations.'
  },
  hold: {
    title: 'Send to Hold',
    endpoint: API.TOPUP_RUN_HOLD,
    payload: (runId, decision, remark) => ({
      runId,
      topUpLineIds: decision.ids,
      remark
    }),
    submitLabel: 'Send to Hold',
    text: 'The top-up(s) go to Hold. No voucher is posted for them; they are offered again in later reconciliations.'
  },
  holdRow: {
    title: 'Hold the Mismatched Row',
    endpoint: API.TOPUP_RUN_HOLD,
    payload: (runId, decision, remark) => ({
      runId,
      matchId: decision.matchId,
      remark
    }),
    submitLabel: 'Hold',
    text: 'The top-up(s) of this row go to Hold and its statement line(s) go to Suspense.'
  }
};

export const suspendDecision = (rows) => ({
  kind: 'suspend',
  ids: rows.flatMap((row) => (row.bankLines ?? []).map((line) => line.id)),
  count: rows.length
});

export const holdDecision = (rows) => ({
  kind: 'hold',
  ids: rows.flatMap((row) => (row.topUpLines ?? []).map((line) => line.id)),
  count: rows.length
});

export const holdRowDecision = (row) => ({
  kind: 'holdRow',
  matchId: row.id,
  count: 1
});

const TopUpDecisionModal = ({ runId, decision, onClose, onDone }) => {
  const config = DECISIONS[decision?.kind];
  if (!config) return null;

  return (
    <TopUpReasonModal
      title={config.title}
      endpoint={config.endpoint}
      buildPayload={(remark) => config.payload(runId, decision, remark)}
      submitLabel={config.submitLabel}
      busyLabel="Saving..."
      placeholder="Why?"
      successFallback="Saved"
      failureFallback="The decision could not be saved."
      onClose={onClose}
      onDone={onDone}>
      {decision.count > 1 ? `${decision.count} rows selected. ` : ''}
      {config.text}
    </TopUpReasonModal>
  );
};

export default TopUpDecisionModal;
