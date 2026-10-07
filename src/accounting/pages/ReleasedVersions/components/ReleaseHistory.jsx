// --- local ---
import { ENVIRONMENT, ENVIRONMENT_LABEL } from '../releaseModel';
import styles from '../releasedVersions.module.css';
import { ProtectedChip, VersionMeta, ViewDetailsLink } from './VersionCell';

const MAX_TOPICS = 4;

/** Small markers for where this version is running right now. */
export const EnvironmentMarkers = ({ stakeholder, release, isLatest }) => {
  const running = [ENVIRONMENT.QA, ENVIRONMENT.UAT, ENVIRONMENT.LIVE].filter(
    (environment) =>
      stakeholder.environments[environment]?.release?.tagName ===
      release.tagName
  );

  if (!isLatest && !running.length) return null;

  return (
    <span className={styles.markers}>
      {isLatest && <span className="odoo-badge odoo-badge--muted">Latest</span>}
      {running.map((environment) => (
        <span
          key={environment}
          className={`odoo-badge ${
            environment === ENVIRONMENT.LIVE
              ? 'odoo-badge--success'
              : 'odoo-badge--info'
          }`}>
          In {ENVIRONMENT_LABEL[environment]}
        </span>
      ))}
    </span>
  );
};

/**
 * The topics a release's notes cover (their headings), so the history can be
 * scanned without opening each one.
 */
const Topics = ({ sections }) => {
  if (!sections.length) return null;

  const shown = sections.slice(0, MAX_TOPICS);
  const hidden = sections.length - shown.length;

  return (
    <span className={styles.topics}>
      {shown.map((section) => (
        <span key={section.id} className={styles.topic}>
          {section.title}
        </span>
      ))}
      {hidden > 0 && <span className={styles.topicMore}>+{hidden} more</span>}
    </span>
  );
};

/** Every tagged version of one stakeholder, newest first. */
const ReleaseHistory = ({ stakeholder }) => (
  <ol
    className={styles.historyList}
    aria-label={`${stakeholder.label} versions`}>
    {stakeholder.releases.map((release, index) => (
      <li key={release.tagName} className={styles.historyItem}>
        <div className={styles.historyVersion}>
          <span className={styles.version}>{release.version}</span>
          {release.isProtected && <ProtectedChip />}
          <EnvironmentMarkers
            stakeholder={stakeholder}
            release={release}
            isLatest={index === 0}
          />
        </div>

        <VersionMeta release={release} />

        <div className={styles.historyTopics}>
          {release.sections.length ? (
            <Topics sections={release.sections} />
          ) : (
            <span className={styles.emptyHint}>
              {release.notes.trim() ? 'Release notes' : 'No release notes'}
            </span>
          )}
        </div>

        <div className={styles.historyAction}>
          <ViewDetailsLink release={release} />
        </div>
      </li>
    ))}
  </ol>
);

export default ReleaseHistory;
