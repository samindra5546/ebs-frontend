// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankRunBucketTabs from '@reconciliation/components/BankRunBucketTabs';
import BankRunSummaryCard from '@reconciliation/components/BankRunSummaryCard';
import useGET from '@reconciliation/hooks/use-get.hook';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * What the run record knows about its statement, in the shape of a
 * `BankStatementUpload/GetAll` row - for View Statement Lines (user,
 * 2026-10-12), so Bank Statement Details is not opened blind. The record has
 * no file name, line counts or upload time, so the details page looks the full
 * row up by the account (`uploadIsPartial`) and falls back to this.
 *
 * The period is the RUN's - Start is sent with the statement's own dates, so
 * the two agree for a run started from an upload.
 */
const uploadHeaderFromRun = (run) => ({
  id: run.bankStatementUploadId,
  bankAccountId: run.bankAccountId,
  bankCode: run.bankCode,
  statementDateFrom: run.periodFrom,
  statementDateTo: run.periodTo,
  openingBalance: run.statementOpeningBalance,
  closingBalance: run.statementClosingBalance,
  // So the statement page links back here (Open Reconciliation Run).
  runId: run.id
});

/**
 * Bank Run Details - route `bank-run-history/:id/details`.
 *
 * Reads `BankReconciliationRun/Get/{runId}`, which answers the run record
 * directly under `data` (no `{ header, lines }` split, unlike the OTA
 * `ReconciliationRun/Get/{id}`), and renders it through BankRunSummaryCard -
 * the same card Bank Reconciliation shows for a run it has just started -
 * followed by the run's lines, one tab per bucket, via BankRunBucketTabs.
 */
const BankRunDetails = () => {
  const { hasViewPermission } = useAccessPermission();
  const { id } = useParams();
  const navigate = useNavigate();

  const { TITLE_TEXT, BANK_RUN_DETAILS_TITLE_TEXT } =
    BREADCRUMB_TEXT.bankRunHistory;

  const { data, isFetching, isError, error, refetch } = useGET(
    `${API.BANK_RECON_RUN_GET}/${id}`,
    null,
    hasViewPermission && Boolean(id)
  );

  const run = data?.data ?? null;

  const refreshRun = useRefreshRun(id, run?.bankAccountId);

  /**
   * Re-Run (a draft only, 2026-10-14) answers with a NEW run - Start replaces
   * the account's earlier drafts - so the page moves to it, replacing this
   * entry so Back does not land on the replaced draft. The same id back means
   * the run was re-done in place: refresh it.
   */
  const handleRerun = (newRunId) => {
    if (newRunId && newRunId !== id) {
      navigate(`/bank-run-history/${newRunId}/details`, { replace: true });
      return;
    }
    refreshRun();
  };

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={BANK_RUN_DETAILS_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  const renderBody = () => {
    if (isFetching && !run) return <Loading />;

    if (!run) {
      return (
        <div className="d-flex flex-column align-items-center gap-2 p-3">
          <p className="text-danger m-0">
            {(isError && error?.message) ||
              'This reconciliation run could not be loaded.'}
          </p>
          <Button
            type="button"
            variant="outline-primary"
            size="sm"
            onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      );
    }

    return (
      <>
        <BankRunSummaryCard
          run={run}
          // Back to the list once cancelled (user, 2026-10-12): the run may no
          // longer load - RunStatuses has no Cancelled member - and the list
          // shows what became of it. `replace`, so Back does not return here.
          onCancelled={() => navigate('/bank-run-history', { replace: true })}
          onRerun={handleRerun}
          actions={
            run?.bankStatementUploadId && (
              <Button
                type="button"
                variant="outline-primary"
                size="sm"
                // Absolute: reconciliation routes mount at `path: ''`. The run's
                // part of the upload header travels as router state; the details
                // page completes it (see uploadHeaderFromRun).
                onClick={() =>
                  navigate(
                    `/bank-uploaded/${run.bankStatementUploadId}/details`,
                    {
                      state: {
                        upload: uploadHeaderFromRun(run),
                        uploadIsPartial: true
                      }
                    }
                  )
                }>
                View Statement Lines
              </Button>
            )
          }
        />

        {/* The id comes from the ROUTE, so the tables still load if the
            record ever stops echoing it. */}
        <BankRunBucketTabs runId={id} run={run} />
      </>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_RUN_DETAILS_TITLE_TEXT}
        // Back to the list it was opened from.
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankRunDetails;
