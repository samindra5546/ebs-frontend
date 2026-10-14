// --- third-party packages ---
import { useEffect, useState } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import usePost from '@reconciliation/hooks/use-post.hook';
import { bankRunFailureAlert } from '@reconciliation/Utils/alerts';
import { bankRunIdOf } from '@reconciliation/Utils/bankReconLines';
import { bankReconciliationRunConfirmation } from '@reconciliation/Utils/confirmations';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';

// --- other modules ---
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';

/**
 * Starts a bank reconciliation run on an uploaded statement - for Bank
 * Statement Details (user, 2026-10-12), with the same confirm, loader and
 * refusal dialog as Bank Reconciliation's Run Reconciliation. (Bank
 * Reconciliation keeps its own copy: its loader is shared with the upload.)
 *
 * `startRun({ bankAccountId, bankStatementUploadId, statementDateFrom,
 * statementDateTo, bankAccountLabel })` asks first, then POSTs
 * `BankReconciliationRun/Start` with exactly the four keys its DTO declares
 * (`additionalProperties: false`); a missing period date is left out rather
 * than sent as ''. `onStarted(runId, data)` gets the new run's id - null when
 * the answer carried none.
 *
 * `options.confirm` swaps the question asked first - Re-Run asks its own
 * (bankReconciliationRerunConfirmation, 2026-10-14); same `{ bankAccountLabel,
 * periodLabel }` arguments.
 *
 * A refusal's reasons are HELD until the loading dialog has closed:
 * useLoadingSwal closes its dialog from an effect after the request settles,
 * and `Swal.close()` would take the refusal with it (the race Bank
 * Reconciliation's `pendingFailure` documents). The effect below is declared
 * after useLoadingSwal on purpose - effects run in order.
 */
const useStartBankRun = (
  onStarted,
  { confirm = bankReconciliationRunConfirmation } = {}
) => {
  const [pendingFailure, setPendingFailure] = useState(null);

  const onSuccess = (message, data) => {
    notifySuccess(message || 'Bank reconciliation run completed');
    onStarted?.(bankRunIdOf(data), data);
  };

  const onError = (error) => {
    setPendingFailure(toFailureDetails(error?.response?.data));
  };

  const { mutate, isLoading: running } = usePost(
    API.BANK_RECON_RUN_START,
    onSuccess,
    onError
  );

  useLoadingSwal(running, 'Running Bank Reconciliation');

  useEffect(() => {
    if (running || !pendingFailure) return;
    bankRunFailureAlert(pendingFailure);
    setPendingFailure(null);
  }, [running, pendingFailure]);

  const startRun = async ({
    bankAccountId,
    bankStatementUploadId,
    statementDateFrom,
    statementDateTo,
    bankAccountLabel
  }) => {
    if (!bankAccountId || !bankStatementUploadId) return;

    const periodFrom = formatDate(statementDateFrom);
    const periodTo = formatDate(statementDateTo);

    const { isConfirmed } = await confirm({
      bankAccountLabel,
      periodLabel: [periodFrom, periodTo]
        .map((value) => dateFormatter(value))
        .filter(Boolean)
        .join(' to ')
    });
    if (!isConfirmed) return;

    mutate({
      bankAccountId,
      bankStatementUploadId,
      ...(periodFrom ? { periodFrom } : {}),
      ...(periodTo ? { periodTo } : {})
    });
  };

  return { startRun, running };
};

export default useStartBankRun;
