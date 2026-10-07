// --- third-party packages ---
import { MdCheckCircle, MdGroups, MdSchedule, MdScience } from 'react-icons/md';
import { Link } from 'react-router-dom';

// --- local ---
import { deploymentStatusHref, formatRelativeDate } from '../releaseHelpers';
import { QA_BRANCH, STAKEHOLDER_STATUS } from '../releaseModel';
import styles from '../releasedVersions.module.css';

/** A KPI tile; with `to` the whole tile is a link into the status table. */
const Tile = ({ icon: Icon, tone, label, value, detail, to, testId }) => {
  const body = (
    <>
      <span
        className={`${styles.kpiIcon} ${styles[`kpiIcon_${tone}`]}`}
        aria-hidden="true">
        <Icon />
      </span>
      <span className={styles.kpiBody}>
        <span className={styles.kpiLabel}>{label}</span>
        <span className={styles.kpiValue}>{value}</span>
        {detail && <span className={styles.kpiDetail}>{detail}</span>}
      </span>
    </>
  );

  return to ? (
    <Link
      to={to}
      className={`${styles.kpiTile} ${styles.kpiTileLink}`}
      data-testid={testId}>
      {body}
    </Link>
  ) : (
    <div className={styles.kpiTile} data-testid={testId}>
      {body}
    </div>
  );
};

const qaDetail = (environment) => {
  if (!environment) return QA_BRANCH;
  return environment.updatedAt
    ? `${QA_BRANCH} · updated ${formatRelativeDate(environment.updatedAt)}`
    : QA_BRANCH;
};

/** The four numbers a manager opens this page for. */
const SummaryTiles = ({ summary, qa, isEnvironmentReported }) => {
  const { statusCounts, liveOnLatest } = summary;
  const awaitingLive = statusCounts[STAKEHOLDER_STATUS.AWAITING_LIVE];
  const uatOnly = statusCounts[STAKEHOLDER_STATUS.UAT_ONLY];
  const untagged = statusCounts[STAKEHOLDER_STATUS.UNTAGGED];

  return (
    <div className={styles.kpiGrid}>
      <Tile
        icon={MdScience}
        tone="purple"
        label="QA"
        value={qa.latest?.version ?? 'Untagged'}
        detail={qaDetail(qa.environments.qa)}
        to={deploymentStatusHref()}
        testId="release-kpi-qa"
      />
      <Tile
        icon={MdGroups}
        tone="blue"
        label="Stakeholders"
        value={summary.stakeholderCount}
        detail={
          isEnvironmentReported
            ? `${summary.liveEnvironmentCount} Live · ${untagged} without a release tag`
            : 'from release tags (deployments not reported)'
        }
        to={deploymentStatusHref()}
        testId="release-kpi-stakeholders"
      />
      <Tile
        icon={MdCheckCircle}
        tone="green"
        label="Live on latest"
        value={
          isEnvironmentReported
            ? `${liveOnLatest.count} / ${liveOnLatest.total}`
            : '—'
        }
        detail={
          isEnvironmentReported
            ? 'tagged stakeholders with a Live environment'
            : 'Live deployments are not reported yet'
        }
        to={deploymentStatusHref(STAKEHOLDER_STATUS.LIVE_LATEST)}
        testId="release-kpi-live"
      />
      <Tile
        icon={MdSchedule}
        tone="orange"
        label="Awaiting Live"
        value={isEnvironmentReported ? awaitingLive : '—'}
        detail={
          isEnvironmentReported
            ? `newest tag in UAT, not Live · ${uatOnly} UAT only`
            : 'UAT deployments are not reported yet'
        }
        to={deploymentStatusHref(STAKEHOLDER_STATUS.AWAITING_LIVE)}
        testId="release-kpi-awaiting"
      />
    </div>
  );
};

export default SummaryTiles;
