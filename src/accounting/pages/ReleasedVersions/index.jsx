// --- third-party packages ---
import { MdRefresh, MdViewList } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import ReleaseActivityChart from './components/ReleaseActivityChart';
import RolloutCard from './components/RolloutCard';
import SummaryTiles from './components/SummaryTiles';
import { deploymentStatusHref } from './releaseHelpers';
import styles from './releasedVersions.module.css';
import useReleaseData from './useReleaseData';

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT } = BREADCRUMB_TEXT.config;

/**
 * Released Versions - a summary dashboard of what runs where: QA
 * (deployment-stage), and each stakeholder's UAT and Live. Read-only by
 * design: the feed is repository tags, their release notes and the
 * deployment branches, all authored in GitLab.
 *
 * The per-stakeholder table lives on its own page (DeploymentStatus) and
 * release notes on theirs (ReleaseDetails), so this page stays a summary.
 */
const ReleasedVersions = () => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();
  const { dashboard, isLoading, isRefreshing, isError, error, refetch } =
    useReleaseData(hasViewPermission);

  const title = (
    <AccPageTitle
      activeMenu={RELEASED_VERSIONS_TXT}
      motherMenu={CONFIG_TITLE_TXT}
      primaryAction={
        hasViewPermission
          ? {
              label: 'Deployment status',
              icon: <MdViewList />,
              onClick: () => navigate(deploymentStatusHref())
            }
          : undefined
      }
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

  const { releases, stakeholders, qa, summary, isEnvironmentReported } =
    dashboard;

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
        <div className={styles.dashboard} data-testid="release-dashboard">
          <SummaryTiles
            summary={summary}
            qa={qa}
            isEnvironmentReported={isEnvironmentReported}
          />

          <div className={styles.chartRow}>
            <ReleaseActivityChart releases={releases} />
            <RolloutCard
              summary={summary}
              stakeholders={stakeholders}
              isEnvironmentReported={isEnvironmentReported}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ReleasedVersions;
