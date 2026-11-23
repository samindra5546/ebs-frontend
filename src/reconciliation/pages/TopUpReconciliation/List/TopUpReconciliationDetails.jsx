// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import TopUpRunWorkspace from '../components/TopUpRunWorkspace';
import { LIST_PATH } from '../utils/topUpRun';

const TopUpReconciliationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();
  const { TITLE_TEXT, DETAILS } = BREADCRUMB_TEXT.topUpReconciliationList;

  const { data, isFetching, isError, error, refetch } = useGET(
    `${API.TOPUP_RUN_GET}/${id}`,
    null,
    hasViewPermission && Boolean(id)
  );
  const run = data?.data ? { ...data.data, id: data.data.id ?? id } : null;

  if (!hasViewPermission)
    return (
      <>
        <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={DETAILS} />
        <UnauthorizedError />
      </>
    );

  const renderBody = () => {
    if (isFetching && !run) return <Loading />;
    if (!run)
      return (
        <div className="d-flex flex-column align-items-center gap-2 p-3">
          <p className="text-danger m-0">
            {(isError && error?.message) ||
              'This reconciliation could not be loaded.'}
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
    return (
      <TopUpRunWorkspace
        run={run}
        onCancelled={() => navigate(LIST_PATH, { replace: true })}
      />
    );
  };

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={DETAILS} isBack />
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

export default TopUpReconciliationDetails;
