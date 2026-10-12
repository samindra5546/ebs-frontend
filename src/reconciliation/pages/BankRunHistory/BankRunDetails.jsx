// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankRunBucketTabs from '@reconciliation/components/BankRunBucketTabs';
import BankRunSummaryCard from '@reconciliation/components/BankRunSummaryCard';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Bank Run Details - route `bank-run-history/:id/details`.
 *
 * Reads `BankReconciliationRun/{runId}`, which answers the run record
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
          actions={
            run?.bankStatementUploadId && (
              <Button
                type="button"
                variant="outline-primary"
                size="sm"
                // Absolute: reconciliation routes mount at `path: ''`. No router
                // state - the details page then shows the lines without the
                // upload header, which this record does not carry.
                onClick={() =>
                  navigate(
                    `/bank-uploaded/${run.bankStatementUploadId}/details`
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
