// --- third-party packages ---
import { MdInfoOutline, MdRefresh } from 'react-icons/md';
import { useNavigate, useSearchParams } from 'react-router-dom';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import EnvironmentMatrix, {
  ALL_STATUSES
} from './components/EnvironmentMatrix';
import QaPanel from './components/QaPanel';
import { STATUS_META } from './components/StatusPill';
import { RELEASED_VERSIONS_PATH } from './releaseHelpers';
import styles from './releasedVersions.module.css';
import useReleaseData from './useReleaseData';

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT, DEPLOYMENT_STATUS_TXT } =
  BREADCRUMB_TEXT.config;

/** Anything the pipeline could not place - shown, never silently dropped. */
const UnmatchedNote = ({ tags, branches }) => {
  if (!tags.length && !branches.length) return null;

  return (
    <div className={styles.unmatchedNote} data-testid="release-unmatched">
      <MdInfoOutline aria-hidden="true" />
      <div>
        {tags.length > 0 && (
          <p className="mb-1">
            {tags.length === 1 ? 'This tag does' : 'These tags do'} not match
            any deployment-uat branch, so{' '}
            {tags.length === 1 ? 'it is' : 'they are'} not listed:{' '}
            {tags.map((release) => release.tagName).join(', ')}
          </p>
        )}
        {branches.length > 0 && (
          <p className="mb-0">
            No deployment-uat branch for: {branches.join(', ')}
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * Deployment Status - every stakeholder's UAT and Live, plus the shared QA
 * environment. Split off the dashboard so the dashboard stays a summary.
 */
const DeploymentStatus = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasViewPermission } = useAccessPermission();
  const { dashboard, isLoading, isRefreshing, isError, error, refetch } =
    useReleaseData(hasViewPermission);

  // An unknown ?status= (a stale bookmark) falls back to everything.
  const requested = searchParams.get('status');
  const statusFilter = STATUS_META[requested] ? requested : ALL_STATUSES;

  const setStatusFilter = (status) =>
    setSearchParams(status === ALL_STATUSES ? {} : { status }, {
      replace: true
    });

  const title = (
    <AccPageTitle
      activeMenu={RELEASED_VERSIONS_TXT}
      motherMenu={CONFIG_TITLE_TXT}
      subMenus={[DEPLOYMENT_STATUS_TXT]}
      isBackCallback={() => navigate(RELEASED_VERSIONS_PATH)}
      actions={
        hasViewPermission
          ? [
              {
                label: isRefreshing ? 'Refreshing…' : 'Refresh',
                icon: <MdRefresh />,
                onClick: () => refetch(),
                disabled: isLoading || isRefreshing
              }
            ]
          : []
      }
    />
  );

  if (!hasViewPermission) {
    return (
      <>
        {title}
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      {title}

      {isLoading && <Loading />}

      {isError && (
        <div className={`${styles.panel} text-center text-danger py-5`}>
          {error?.message || 'Could not load the release history.'}
        </div>
      )}

      {!isLoading && !isError && (
        <div className={styles.dashboard} data-testid="deployment-status">
          <QaPanel
            qa={dashboard.qa}
            isEnvironmentReported={dashboard.isEnvironmentReported}
          />

          <UnmatchedNote
            tags={dashboard.unmatchedTags}
            branches={dashboard.unmatchedBranches}
          />

          <EnvironmentMatrix
            stakeholders={dashboard.stakeholders}
            statusCounts={dashboard.summary.statusCounts}
            isEnvironmentReported={dashboard.isEnvironmentReported}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </div>
      )}
    </>
  );
};

export default DeploymentStatus;
