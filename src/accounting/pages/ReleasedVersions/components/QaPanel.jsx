// --- third-party packages ---
import { MdScience } from 'react-icons/md';

// --- local ---
import { formatRelativeDate, formatReleaseDate } from '../releaseHelpers';
import { QA_BRANCH } from '../releaseModel';
import styles from '../releasedVersions.module.css';
import {
  ProtectedChip,
  UntaggedChangesNote,
  VersionMeta,
  ViewDetailsLink
} from './VersionCell';

/**
 * QA is ONE environment shared by every stakeholder - all dev work lands on
 * deployment-stage before it is split into per-client UAT branches - so it is
 * a single panel rather than a column repeated on every row.
 */
const QaPanel = ({ qa, isEnvironmentReported }) => {
  const environment = qa.environments.qa;
  const release = environment?.release ?? null;

  return (
    <section
      className={`${styles.panel} ${styles.qaPanel}`}
      data-testid="release-qa">
      <span
        className={`${styles.kpiIcon} ${styles.kpiIcon_purple}`}
        aria-hidden="true">
        <MdScience />
      </span>

      <div className={styles.qaBody}>
        <span className={styles.eyebrow}>QA · {QA_BRANCH}</span>

        {release ? (
          <>
            <div className={styles.versionLine}>
              <span className={styles.version}>{release.version}</span>
              {release.isProtected && <ProtectedChip />}
              {qa.releases.length > 1 && (
                <span className={styles.emptyHint}>
                  {qa.releases.length} QA versions
                </span>
              )}
            </div>
            <VersionMeta release={release} />
            <UntaggedChangesNote environment={environment} />
          </>
        ) : (
          <>
            <span className={styles.qaUntagged}>No QA release tag yet</span>
            <span className={styles.emptyHint}>
              {isEnvironmentReported && environment?.updatedAt
                ? `Last updated ${formatRelativeDate(environment.updatedAt)} (${formatReleaseDate(environment.updatedAt)}). `
                : ''}
              Tag QA builds as <code>stage/v1.2.0</code> from {QA_BRANCH} to
              track them here.
            </span>
          </>
        )}
      </div>

      {release && (
        <div className={styles.qaAction}>
          <ViewDetailsLink release={release} />
        </div>
      )}
    </section>
  );
};

export default QaPanel;
