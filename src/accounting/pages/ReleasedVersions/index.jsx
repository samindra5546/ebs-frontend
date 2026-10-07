// --- third-party packages ---
import { MdRefresh } from 'react-icons/md';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import EnvironmentMatrix from './components/EnvironmentMatrix';
import ReleaseActivityChart from './components/ReleaseActivityChart';
import RolloutCard from './components/RolloutCard';
import SummaryTiles from './components/SummaryTiles';
import styles from './releasedVersions.module.css';
import useReleaseData from './useReleaseData';

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT } = BREADCRUMB_TEXT.config;

/**
 * Released Versions - a release dashboard for tracking what each stakeholder
 * runs in QA, UAT and Live. Read-only by design: the feed is repository tags,
 * their release notes and the deployment branches, all authored in GitLab.
 *
 * Release notes open on their own page (ReleaseDetails), where the Markdown is
 * rendered properly instead of being flattened into bullet text.
 */
const ReleasedVersions = () => {
  const { hasViewPermission } = useAccessPermission();
  const { dashboard, isLoading, isRefreshing, isError, error, refetch } =
    useReleaseData(hasViewPermission);

  const title = (
    <AccPageTitle
      activeMenu={RELEASED_VERSIONS_TXT}
      motherMenu={CONFIG_TITLE_TXT}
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

  const { releases, stakeholders, summary, isEnvironmentReported } = dashboard;

  return (
    <>
      {title}

      {isLoading && <Loading />}

      {isError && (
        <div className={`${styles.panel} text-center text-danger py-5`}>
          {error?.message || 'Could not load the release history.'}
        </div>
      )}

      {!isLoading && !isError && stakeholders.length === 0 && (
        <div className={`${styles.panel} text-center text-muted py-5`}>
          No released versions have been published yet.
        </div>
      )}

      {!isLoading && !isError && stakeholders.length > 0 && (
        <div className={styles.dashboard} data-testid="release-dashboard">
          <SummaryTiles
            summary={summary}
            isEnvironmentReported={isEnvironmentReported}
          />

          <div className={styles.chartRow}>
            <ReleaseActivityChart releases={releases} />
            <RolloutCard
              rollout={summary.rollout}
              stakeholders={stakeholders}
              isEnvironmentReported={isEnvironmentReported}
            />
          </div>

          <EnvironmentMatrix
            stakeholders={stakeholders}
            statusCounts={summary.statusCounts}
            isEnvironmentReported={isEnvironmentReported}
          />
        </div>
      )}
    </>
  );
};

export default ReleasedVersions;
