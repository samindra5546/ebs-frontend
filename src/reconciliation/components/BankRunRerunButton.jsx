// --- third-party packages ---
import { MdReplay } from 'react-icons/md';

// --- @reconciliation module ---
import RunActionButton from '@reconciliation/components/RunActionButton';
import useStartBankRun from '@reconciliation/hooks/use-start-bank-run.hook';
import { bankReconciliationRerunConfirmation } from '@reconciliation/Utils/confirmations';
import { rerunAvailability } from '@reconciliation/Utils/runActions';

// --- other modules ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

/**
 * "Re-Run" on a bank run's summary card (user, 2026-10-14) - rendered by
 * BankRunSummaryCard when its caller passes `onRerun`.
 *
 * Re-running is a plain Start (user: "the re-run endpoint is same as run"):
 * `POST BankReconciliationRun/Start` with the run's own `bankAccountId`,
 * `bankStatementUploadId` and period, through useStartBankRun - its own
 * question first (bankReconciliationRerunConfirmation), then the loader and,
 * on a refusal, the same reasons dialog as Run Reconciliation. Start replaces
 * the account's earlier draft runs, so the answer is a NEW run:
 * `onRerun(newRunId, data)` decides where the screen goes.
 *
 * What it is for (user, 2026-10-14): after creating vouchers and resolving
 * lines, re-run to check that every line now matches and the difference is
 * 0. So it is NOT blocked by vouchers already posted - unlike Cancel / Delete.
 * More rules may come later.
 *
 * Shown in every status since 2026-10-15 (RunActionButton): outside a draft,
 * or when the record lacks the account / statement Start needs, its click
 * says why (rerunAvailability). Hidden only without Run Recon (7100).
 */
const BankRunRerunButton = ({ run, bankAccountLabel, onRerun }) => {
  const { hasPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const { startRun, running } = useStartBankRun(onRerun, {
    confirm: bankReconciliationRerunConfirmation
  });

  if (!hasPermission) return null;

  return (
    <RunActionButton
      availability={rerunAvailability(run)}
      label="Re-Run"
      busyLabel="Re-running..."
      icon={MdReplay}
      variant="outline-primary"
      size="sm"
      title="Run the reconciliation again with the current vouchers and resolutions"
      busy={running}
      onClick={() =>
        startRun({
          bankAccountId: run.bankAccountId,
          bankStatementUploadId: run.bankStatementUploadId,
          statementDateFrom: run.periodFrom,
          statementDateTo: run.periodTo,
          bankAccountLabel
        })
      }
      testId="bank-run-rerun"
    />
  );
};

export default BankRunRerunButton;
