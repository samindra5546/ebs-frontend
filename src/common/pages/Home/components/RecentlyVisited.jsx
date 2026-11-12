// --- third-party packages ---
import { FiClock } from 'react-icons/fi';
import { MdStarBorder } from 'react-icons/md';
import { Link } from 'react-router-dom';

// --- local ---
import { RECENT_PAGES_LIMIT } from '../recentPagesStore';
import styles from '../HomePage.module.css';

const SKELETON_WIDTHS = ['55%', '40%', '62%', '48%'];

const RecentlyVisited = ({
  pages,
  isLoading,
  pinnedRoutes = [],
  canPin = false,
  isSaving = false,
  onPin
}) => (
  <section
    className={`${styles.card} ${styles.panel}`}
    aria-labelledby="landing-recent-title"
    data-testid="landing-recent">
    <h2 id="landing-recent-title" className={styles.panelTitle}>
      Recently visited
    </h2>

    {isLoading ? (
      <div className="placeholder-glow" aria-hidden="true">
        {SKELETON_WIDTHS.map((width) => (
          <span
            key={width}
            className="placeholder rounded d-block my-3"
            style={{ width, height: '0.9rem' }}
          />
        ))}
      </div>
    ) : pages.length ? (
      <ul className={styles.plainList}>
        {pages.slice(0, RECENT_PAGES_LIMIT).map((page) => (
          <li key={page.route} className={styles.recentItem}>
            <Link
              to={`/${page.route}`}
              className={styles.recentRow}
              data-testid={`recent-page-${page.route}`}>
              <FiClock className={styles.recentIcon} aria-hidden="true" />
              <span className={styles.recentName} title={page.label}>
                {page.label}
              </span>
              {page.context && (
                <span className={styles.recentContext} title={page.context}>
                  {page.context}
                </span>
              )}
            </Link>
            {/* Only for pages not pinned yet, and only while a slot is free. */}
            {canPin && onPin && !pinnedRoutes.includes(page.route) && (
              <button
                type="button"
                className={styles.recentPin}
                disabled={isSaving}
                title="Add to Quick access"
                aria-label={`Add ${page.label} to Quick access`}
                data-testid={`recent-pin-${page.route}`}
                onClick={() => onPin(page.route)}>
                <MdStarBorder aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
    ) : (
      <p className={styles.empty} data-testid="landing-recent-empty">
        Pages you open will show up here.
      </p>
    )}
  </section>
);

export default RecentlyVisited;
