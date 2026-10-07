// --- third-party packages ---
import {
  MdArrowForward,
  MdCommit,
  MdLock,
  MdPerson,
  MdSchedule,
  MdWarningAmber
} from 'react-icons/md';
import { Link } from 'react-router-dom';

// --- local ---
import {
  formatRelativeDate,
  formatReleaseDate,
  releaseDetailsHref
} from '../releaseHelpers';
import styles from '../releasedVersions.module.css';

/** "Protected" chip - a protected tag cannot be moved or deleted in GitLab. */
export const ProtectedChip = () => (
  <span
    className={styles.protectedChip}
    title="Protected tag - cannot be moved or deleted">
    <MdLock aria-hidden="true" />
    Protected
  </span>
);

export const VersionMeta = ({ release }) => (
  <div className={styles.versionMeta}>
    {release.date && (
      <span title={formatRelativeDate(release.date)}>
        <MdSchedule aria-hidden="true" />
        {formatReleaseDate(release.date)}
      </span>
    )}
    {release.author && (
      <span>
        <MdPerson aria-hidden="true" />
        {release.author}
      </span>
    )}
  </div>
);

export const ViewDetailsLink = ({ release, label = 'View details' }) => (
  <Link
    to={releaseDetailsHref(release.tagName)}
    className={`btn btn-sm btn-outline-primary ${styles.detailsButton}`}
    data-testid="release-view-details"
    data-tag={release.tagName}>
    {label}
    <MdArrowForward aria-hidden="true" />
  </Link>
);

/**
 * The branch kept moving after its tag - what is deployed includes commits
 * nobody has tagged yet. Not an error, but a manager should see it.
 */
export const UntaggedChangesNote = ({ environment }) =>
  environment?.hasUntaggedChanges ? (
    <span
      className={styles.untaggedNote}
      title={`${environment.branch} has commits after this tag`}>
      <MdCommit aria-hidden="true" />
      Untagged changes
      {environment.updatedAt &&
        ` · last ${formatReleaseDate(environment.updatedAt)}`}
    </span>
  ) : null;

/**
 * One environment cell of the matrix: what that environment runs - version,
 * when it was cut, who cut it, whether the tag is protected - and the way into
 * its release notes. `empty` explains a cell with nothing in it.
 */
const VersionCell = ({ release, environment, behind = 0, empty }) => {
  if (!release) {
    return (
      <div className={styles.versionCellEmpty}>
        <span className={styles.emptyLabel}>{empty?.label ?? '—'}</span>
        {empty?.hint && <span className={styles.emptyHint}>{empty.hint}</span>}
      </div>
    );
  }

  return (
    <div className={styles.versionCell}>
      <div className={styles.versionLine}>
        <span className={styles.version}>{release.version}</span>
        {release.isProtected && <ProtectedChip />}
      </div>

      <VersionMeta release={release} />

      {behind > 0 && (
        <span className={styles.behindNote}>
          <MdWarningAmber aria-hidden="true" />
          {behind} {behind === 1 ? 'version' : 'versions'} behind
        </span>
      )}

      <UntaggedChangesNote environment={environment} />

      <ViewDetailsLink release={release} />
    </div>
  );
};

export default VersionCell;
