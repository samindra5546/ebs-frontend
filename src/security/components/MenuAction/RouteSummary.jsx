// --- third-party packages ---
import React, { useState } from 'react';

// --- local ---
import { splitRoutes } from './apiRoutes';
import styles from './menuAction.module.css';

const COLLAPSED_COUNT = 4;

/**
 * The API Routes cell of the action table: one chip per route, wrapping,
 * collapsed to the first few with a "+N more" toggle - instead of the whole
 * comma-separated string on one line, which pushed the table into a
 * horizontal scroll.
 */
const RouteSummary = ({ apiRoute }) => {
  const [expanded, setExpanded] = useState(false);
  const routes = splitRoutes(apiRoute);

  if (!routes.length) return <span className="text-muted">-</span>;

  const hiddenCount = routes.length - COLLAPSED_COUNT;
  const shown = expanded ? routes : routes.slice(0, COLLAPSED_COUNT);

  return (
    <div className={styles.summary} data-testid="menu-action-route-summary">
      {shown.map((route, index) => (
        <span key={`${route}-${index}`} className={styles.chip} title={route}>
          {route}
        </span>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          className={`${styles.linkButton} ${styles.summaryToggle}`}
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}>
          {expanded ? 'Show less' : `+${hiddenCount} more`}
        </button>
      )}
    </div>
  );
};

export default RouteSummary;
