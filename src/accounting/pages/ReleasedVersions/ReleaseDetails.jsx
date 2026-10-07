// --- third-party packages ---
import {
  MdArrowBack,
  MdArrowForward,
  MdCheckCircle,
  MdCommit,
  MdHelpOutline,
  MdHistory,
  MdPerson,
  MdRemoveCircleOutline,
  MdSchedule
} from 'react-icons/md';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import MarkdownNotes from './components/MarkdownNotes';
import { EnvironmentMarkers } from './components/ReleaseHistory';
import { ProtectedChip } from './components/VersionCell';
import {
  formatRelativeDate,
  formatReleaseDate,
  RELEASED_VERSIONS_PATH,
  releaseDetailsHref
} from './releaseHelpers';
import {
  ENVIRONMENT,
  ENVIRONMENT_LABEL,
  QA_BRANCH,
  RELEASE_ENV_STATE,
  releaseEnvironmentState,
  streamForRelease
} from './releaseModel';
import styles from './releasedVersions.module.css';
import useReleaseData from './useReleaseData';

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT, RELEASE_DETAILS_TXT } =
  BREADCRUMB_TEXT.config;

/** One environment's verdict on THIS release, worded for a manager. */
const environmentVerdict = ({ state, running }, environment) => {
  const label = ENVIRONMENT_LABEL[environment];
  const runs = running
    ? `${label} runs ${running.version}`
    : `${label} runs an untagged build`;

  switch (state) {
    case RELEASE_ENV_STATE.CURRENT:
      return {
        tone: 'success',
        Icon: MdCheckCircle,
        title: 'Running now',
        text: `This is the version in ${label}.`
      };
    case RELEASE_ENV_STATE.SUPERSEDED:
      return {
        tone: 'muted',
        Icon: MdHistory,
        title: 'Superseded',
        text: `${runs}, a newer version.`
      };
    case RELEASE_ENV_STATE.PENDING:
      return {
        tone: 'warning',
        Icon: MdSchedule,
        title: 'Not yet deployed',
        text: `${runs}.`
      };
    case RELEASE_ENV_STATE.NO_ENVIRONMENT:
      return {
        tone: 'muted',
        Icon: MdRemoveCircleOutline,
        title: `No ${label} environment`,
        text:
          environment === ENVIRONMENT.LIVE
            ? 'This stakeholder has no deployment-prod branch.'
            : 'There is no deployment branch for it.'
      };
    default:
      return {
        tone: 'muted',
        Icon: MdHelpOutline,
        title: 'Not reported',
        text: 'The server does not report deployments yet.'
      };
  }
};

/**
 * The branch a tag was cut from. Git does not record it, so it comes from the
 * naming convention: `stage/...` from deployment-stage, `<client>/...` from
 * that client's UAT branch.
 */
const sourceBranch = (stream, release) =>
  release.isQa ? QA_BRANCH : (stream?.environments?.uat?.branch ?? null);

const EnvironmentStrip = ({ stream, release, isEnvironmentReported }) => {
  const branch = sourceBranch(stream, release);
  const when = release.date ? ` ${formatRelativeDate(release.date)}` : '';
  const environments = release.isQa
    ? [ENVIRONMENT.QA]
    : [ENVIRONMENT.UAT, ENVIRONMENT.LIVE];

  const cards = [
    {
      key: 'tag',
      name: 'Tag',
      tone: 'success',
      Icon: MdCheckCircle,
      title: 'Tagged',
      text: branch ? `Cut from ${branch}${when}.` : `Tagged${when}.`
    },
    ...environments.map((environment) => ({
      key: environment,
      name: ENVIRONMENT_LABEL[environment],
      ...environmentVerdict(
        releaseEnvironmentState(
          stream,
          release,
          environment,
          isEnvironmentReported
        ),
        environment
      )
    }))
  ];

  return (
    <div className={styles.envStrip}>
      {cards.map(({ key, name, tone, Icon, title, text }) => (
        <div
          key={key}
          className={`${styles.envCard} ${styles[`envCard_${tone}`]}`}
          data-testid={`release-env-${key}`}>
          <span className={styles.envName}>{name}</span>
          <span className={styles.envTitle}>
            <Icon aria-hidden="true" />
            {title}
          </span>
          <span className={styles.envText}>{text}</span>
        </div>
      ))}
    </div>
  );
};

const scrollToSection = (id) =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const ReleaseDetails = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tagName = searchParams.get('tag') ?? '';

  const location = useLocation();
  const { hasViewPermission } = useAccessPermission();
  const { dashboard, isLoading, isError, error } =
    useReleaseData(hasViewPermission);

  const release = dashboard.releases.find((r) => r.tagName === tagName);
  // The QA stream, the release's stakeholder, or null for a tag that matches
  // no deployment-uat branch.
  const stakeholder = streamForRelease(dashboard, release);

  const title = (
    <AccPageTitle
      activeMenu={RELEASED_VERSIONS_TXT}
      motherMenu={CONFIG_TITLE_TXT}
      subMenus={[
        release
          ? `${stakeholder?.label ?? ''} ${release.version}`.trim()
          : RELEASE_DETAILS_TXT
      ]}
      // Back to wherever the user came from (dashboard or status table); a
      // deep-linked or new-tab visit has no such entry, so it goes to the
      // dashboard instead of leaving the app.
      isBackCallback={() =>
        location.key === 'default'
          ? navigate(RELEASED_VERSIONS_PATH)
          : navigate(-1)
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

  if (isLoading) {
    return (
      <>
        {title}
        <Loading />
      </>
    );
  }

  if (isError || !release) {
    return (
      <>
        {title}
        <div
          className={`${styles.panel} text-center py-5`}
          data-testid="release-not-found">
          <p className={isError ? 'text-danger' : 'text-muted'}>
            {isError
              ? error?.message || 'Could not load the release history.'
              : `No release named "${tagName}" was found.`}
          </p>
          <Link
            to={RELEASED_VERSIONS_PATH}
            className="btn btn-sm btn-outline-primary">
            Back to Released Versions
          </Link>
        </div>
      </>
    );
  }

  const versions = stakeholder?.releases ?? [release];
  const index = versions.findIndex((r) => r.tagName === release.tagName);
  const newer = index > 0 ? versions[index - 1] : null;
  const older = index >= 0 ? (versions[index + 1] ?? null) : null;
  const hasNotes = Boolean(release.notes.trim());

  return (
    <>
      {title}

      <div className={styles.dashboard} data-testid="release-details">
        <section className={`${styles.panel} ${styles.detailHeader}`}>
          <div className={styles.detailHeading}>
            <span className={styles.eyebrow}>{stakeholder?.label}</span>
            <div className={styles.detailTitleLine}>
              <h2 className={styles.detailVersion}>{release.version}</h2>
              {release.isProtected && <ProtectedChip />}
              {stakeholder && (
                <EnvironmentMarkers
                  stakeholder={stakeholder}
                  release={release}
                  isLatest={index === 0}
                />
              )}
            </div>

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
              {release.commit.shortId && (
                <span>
                  <MdCommit aria-hidden="true" />
                  {release.commit.webUrl ? (
                    <a
                      href={release.commit.webUrl}
                      target="_blank"
                      rel="noopener noreferrer">
                      {release.commit.shortId}
                    </a>
                  ) : (
                    release.commit.shortId
                  )}
                </span>
              )}
              <span className={styles.tagName}>{release.tagName}</span>
            </div>
          </div>

          <EnvironmentStrip
            stream={stakeholder}
            release={release}
            isEnvironmentReported={dashboard.isEnvironmentReported}
          />
        </section>

        <div className={styles.detailBody}>
          <article className={`${styles.panel} ${styles.notesPanel}`}>
            <h3 className={styles.panelTitle}>What changed</h3>
            {hasNotes ? (
              <MarkdownNotes source={release.notes} />
            ) : (
              <p className={styles.emptyHint}>
                No release notes were written for this version.
              </p>
            )}

            <nav className={styles.pager} aria-label="Other versions">
              {older ? (
                <Link
                  to={releaseDetailsHref(older.tagName)}
                  className={styles.pagerLink}>
                  <MdArrowBack aria-hidden="true" />
                  <span>
                    <span className={styles.pagerHint}>Previous version</span>
                    {older.version}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {newer && (
                <Link
                  to={releaseDetailsHref(newer.tagName)}
                  className={`${styles.pagerLink} ${styles.pagerLinkNext}`}>
                  <span>
                    <span className={styles.pagerHint}>Next version</span>
                    {newer.version}
                  </span>
                  <MdArrowForward aria-hidden="true" />
                </Link>
              )}
            </nav>
          </article>

          <aside className={styles.detailAside}>
            {release.sections.length > 1 && (
              <section className={styles.panel}>
                <h3 className={styles.panelTitle}>In this release</h3>
                <ul className={styles.toc}>
                  {release.sections.map((section) => (
                    <li key={section.id}>
                      <button
                        type="button"
                        className={styles.tocLink}
                        onClick={() => scrollToSection(section.id)}>
                        <span>{section.title}</span>
                        {section.count > 0 && (
                          <span className={styles.filterCount}>
                            {section.count}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {versions.length > 1 && (
              <section className={styles.panel}>
                <h3 className={styles.panelTitle}>
                  {stakeholder?.label} versions
                </h3>
                <ul className={styles.toc}>
                  {versions.map((version) => (
                    <li key={version.tagName}>
                      <Link
                        to={releaseDetailsHref(version.tagName)}
                        className={styles.tocLink}
                        aria-current={
                          version.tagName === release.tagName
                            ? 'page'
                            : undefined
                        }>
                        <span>{version.version}</span>
                        <span className={styles.tocDate}>
                          {formatReleaseDate(version.date)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </>
  );
};

export default ReleaseDetails;
