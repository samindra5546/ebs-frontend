// --- third-party packages ---
import { MdArrowForward } from 'react-icons/md';
import { Link } from 'react-router-dom';

// --- local ---
import { deploymentStatusHref, releaseDetailsHref } from '../releaseHelpers';
import { STAKEHOLDER_STATUS } from '../releaseModel';
import styles from '../releasedVersions.module.css';
import StatusPill from './StatusPill';

const MAX_WAITING = 5;

const Meter = ({ label, count, total, testId }) => {
  const percent = total ? Math.round((count / total) * 100) : 0;

  return (
    <div className={styles.meter} data-testid={testId}>
      <div className={styles.meterHeader}>
        <span className={styles.meterLabel}>{label}</span>
        <span className={styles.meterValue}>
          {count} of {total}{' '}
          <span className={styles.meterPercent}>({percent}%)</span>
        </span>
      </div>
      <progress
        className={styles.meterBar}
        value={count}
        max={Math.max(total, 1)}
        aria-label={`${label}: ${count} of ${total}`}
      />
    </div>
  );
};

/**
 * How much of the pipeline is tagged and promoted, and which stakeholders
 * are waiting on a Live promotion right now.
 */
const RolloutCard = ({ summary, stakeholders, isEnvironmentReported }) => {
  const waiting = stakeholders.filter(
    (row) => row.status === STAKEHOLDER_STATUS.AWAITING_LIVE
  );

  return (
    <section
      className={`${styles.panel} ${styles.chartPanel}`}
      data-testid="release-rollout">
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Release coverage</h2>
        <Link to={deploymentStatusHref()} className={styles.panelLink}>
          All stakeholders
          <MdArrowForward aria-hidden="true" />
        </Link>
      </div>

      {!isEnvironmentReported ? (
        <p className={`${styles.emptyHint} mt-3`}>
          UAT and Live deployments are not reported by the server yet, so
          coverage cannot be measured.
        </p>
      ) : (
        <>
          <div className={styles.meters}>
            <Meter
              label="Stakeholders with a release tag"
              count={summary.taggedStakeholderCount}
              total={summary.stakeholderCount}
              testId="release-rollout-tagged"
            />
            <Meter
              label="Live on the newest tag"
              count={summary.liveOnLatest.count}
              total={summary.liveOnLatest.total}
              testId="release-rollout-live"
            />
          </div>

          <h3 className={styles.waitingTitle}>Waiting for Live</h3>
          {waiting.length === 0 ? (
            <p className={styles.emptyHint}>
              Every newest tag with a Live environment is Live.
            </p>
          ) : (
            <ul className={styles.waitingList} data-testid="release-waiting">
              {waiting.slice(0, MAX_WAITING).map((row) => (
                <li key={row.key} className={styles.waitingItem}>
                  <div className={styles.waitingText}>
                    <Link to={releaseDetailsHref(row.latest.tagName)}>
                      {row.label} {row.latest.version}
                    </Link>
                    <span className={styles.emptyHint}>
                      {row.environments.live?.release
                        ? `Live runs ${row.environments.live.release.version}`
                        : 'Live runs an untagged build'}
                    </span>
                  </div>
                  <StatusPill status={row.status} />
                </li>
              ))}
              {waiting.length > MAX_WAITING && (
                <li className={styles.emptyHint}>
                  <Link
                    to={deploymentStatusHref(STAKEHOLDER_STATUS.AWAITING_LIVE)}>
                    +{waiting.length - MAX_WAITING} more
                  </Link>
                </li>
              )}
            </ul>
          )}
        </>
      )}
    </section>
  );
};

export default RolloutCard;
