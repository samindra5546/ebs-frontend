// --- third-party packages ---
import {
  MdCheckCircle,
  MdGroups,
  MdLocalOffer,
  MdSchedule
} from 'react-icons/md';

// --- local ---
import { STAKEHOLDER_STATUS } from '../releaseModel';
import styles from '../releasedVersions.module.css';

const Tile = ({ icon: Icon, tone, label, value, detail, testId }) => (
  <div className={styles.kpiTile} data-testid={testId}>
    <span
      className={`${styles.kpiIcon} ${styles[`kpiIcon_${tone}`]}`}
      aria-hidden="true">
      <Icon />
    </span>
    <div className={styles.kpiBody}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value}</span>
      {detail && <span className={styles.kpiDetail}>{detail}</span>}
    </div>
  </div>
);

/** The four numbers a manager opens this page for. */
const SummaryTiles = ({ summary, isEnvironmentReported }) => {
  const { statusCounts, rollout } = summary;
  const awaitingLive = statusCounts[STAKEHOLDER_STATUS.AWAITING_LIVE];
  const awaitingUat = statusCounts[STAKEHOLDER_STATUS.AWAITING_UAT];
  const untagged = statusCounts[STAKEHOLDER_STATUS.UNTAGGED];

  return (
    <div className={styles.kpiGrid}>
      <Tile
        icon={MdGroups}
        tone="blue"
        label="Stakeholders"
        value={summary.stakeholderCount}
        detail={
          untagged > 0
            ? `${untagged} deployed without a release tag`
            : `${summary.taggedStakeholderCount} with a tagged release`
        }
        testId="release-kpi-stakeholders"
      />
      <Tile
        icon={MdLocalOffer}
        tone="purple"
        label="Released versions"
        value={summary.releaseCount}
        detail={`${summary.recentReleaseCount} in the last 30 days`}
        testId="release-kpi-releases"
      />
      <Tile
        icon={MdCheckCircle}
        tone="green"
        label="Live on latest"
        value={
          isEnvironmentReported
            ? `${rollout.live.onLatest} / ${rollout.live.total}`
            : '—'
        }
        detail={
          isEnvironmentReported
            ? 'stakeholders whose Live runs the newest version'
            : 'Live deployments are not reported yet'
        }
        testId="release-kpi-live"
      />
      <Tile
        icon={MdSchedule}
        tone="orange"
        label="Awaiting promotion"
        value={isEnvironmentReported ? awaitingLive + awaitingUat : '—'}
        detail={
          isEnvironmentReported
            ? `${awaitingLive} to Live · ${awaitingUat} to UAT`
            : 'UAT deployments are not reported yet'
        }
        testId="release-kpi-awaiting"
      />
    </div>
  );
};

export default SummaryTiles;
