// --- third-party packages ---
import { Link } from 'react-router-dom';

// --- local ---
import { releaseDetailsHref } from '../releaseHelpers';
import {
  ENVIRONMENT,
  ENVIRONMENT_LABEL,
  STAKEHOLDER_STATUS
} from '../releaseModel';
import styles from '../releasedVersions.module.css';
import StatusPill from './StatusPill';

const MAX_WAITING = 5;

const Meter = ({ environment, onLatest, total }) => {
  const label = ENVIRONMENT_LABEL[environment];
  const percent = total ? Math.round((onLatest / total) * 100) : 0;

  return (
    <div
      className={styles.meter}
      data-testid={`release-rollout-${environment}`}>
      <div className={styles.meterHeader}>
        <span className={styles.meterLabel}>{label}</span>
        <span className={styles.meterValue}>
          {onLatest} of {total}{' '}
          <span className={styles.meterPercent}>({percent}%)</span>
        </span>
      </div>
      <progress
        className={styles.meterBar}
        value={onLatest}
        max={Math.max(total, 1)}
        aria-label={`${label}: ${onLatest} of ${total} stakeholders on their latest version`}
      />
    </div>
  );
};

/** Where the waiting version is, and what the next environment runs. */
const waitingText = (row) => {
  const next =
    row.status === STAKEHOLDER_STATUS.AWAITING_LIVE
      ? ENVIRONMENT.LIVE
      : ENVIRONMENT.UAT;
  const deployment = row.environments[next];
  const label = ENVIRONMENT_LABEL[next];

  if (!deployment) return `No ${label} environment yet`;
  return deployment.release
    ? `${label} runs ${deployment.release.version}`
    : `${label} runs an untagged build`;
};

/**
 * How far the newest version of each stakeholder has travelled, and which
 * stakeholders are waiting on a promotion. Coverage is out of the
 * stakeholders that HAVE that environment and at least one tag - a client
 * with no Live branch is not "behind" on Live.
 */
const RolloutCard = ({ rollout, stakeholders, isEnvironmentReported }) => {
  const waiting = stakeholders.filter(
    (row) =>
      row.status === STAKEHOLDER_STATUS.AWAITING_LIVE ||
      row.status === STAKEHOLDER_STATUS.AWAITING_UAT
  );

  return (
    <section
      className={`${styles.panel} ${styles.chartPanel}`}
      data-testid="release-rollout">
      <h2 className={styles.panelTitle}>Rollout of latest versions</h2>
      <p className={styles.panelSubtitle}>
        Stakeholders whose environment runs their newest tagged version
      </p>

      {!isEnvironmentReported && (
        <p className={`${styles.emptyHint} mt-3`}>
          UAT and Live deployments are not reported by the server yet, so
          rollout cannot be measured.
        </p>
      )}

      {isEnvironmentReported && (
        <>
          <div className={styles.meters}>
            {[ENVIRONMENT.UAT, ENVIRONMENT.LIVE].map((environment) => (
              <Meter
                key={environment}
                environment={environment}
                {...rollout[environment]}
              />
            ))}
          </div>

          <h3 className={styles.waitingTitle}>Waiting for promotion</h3>
          {waiting.length === 0 ? (
            <p className={styles.emptyHint}>
              Every newest version has reached Live.
            </p>
          ) : (
            <ul className={styles.waitingList} data-testid="release-waiting">
              {waiting.slice(0, MAX_WAITING).map((row) => (
                <li key={row.key} className={styles.waitingItem}>
                  <div className={styles.waitingText}>
                    <Link to={releaseDetailsHref(row.latest.tagName)}>
                      {row.label} {row.latest.version}
                    </Link>
                    <span className={styles.emptyHint}>{waitingText(row)}</span>
                  </div>
                  <StatusPill status={row.status} />
                </li>
              ))}
              {waiting.length > MAX_WAITING && (
                <li className={styles.emptyHint}>
                  +{waiting.length - MAX_WAITING} more - filter the table below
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
