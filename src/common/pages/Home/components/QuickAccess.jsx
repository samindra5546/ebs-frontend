// --- third-party packages ---
import {
  FiBarChart2,
  FiEdit2,
  FiFileText,
  FiGrid,
  FiList,
  FiPlus,
  FiSettings,
  FiX
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

// --- local ---
import { QUICK_ACCESS_LIMIT } from '../useQuickAccess';
import styles from '../HomePage.module.css';

// What a page is, guessed from its name - the menu permission list carries no
// icon. First match wins, so "Voucher List" is a list, not an entry form.
const PAGE_ICON_RULES = [
  [/dashboard|group|category/i, FiGrid],
  [/report|summary|statement|balance|ledger|analysis/i, FiBarChart2],
  [/list|queue|history|log/i, FiList],
  [/setup|setting|config|mapping|map\b/i, FiSettings],
  [/create|entry|add|new|voucher|journal/i, FiEdit2]
];

const iconForPage = (label) =>
  PAGE_ICON_RULES.find(([pattern]) => pattern.test(label ?? ''))?.[1] ??
  FiFileText;

// Same swatches as the module grid, in the reference mockup's order.
const TILE_TINTS = [
  'tile-tint-blue',
  'tile-tint-purple',
  'tile-tint-green',
  'tile-tint-orange',
  'tile-tint-red'
];

const QuickAccessTile = ({ page, index, isSaving, onRemove }) => {
  const Icon = iconForPage(page.label);
  return (
    <div
      className={styles.tile}
      data-testid={`quick-access-tile-${page.route}`}>
      <Link
        to={`/${page.route}`}
        className={`${styles.card} ${styles.tileLink}`}
        title={page.label}>
        <span
          className={`odoo-app-tile-icon odoo-app-tile-icon--${
            TILE_TINTS[index % TILE_TINTS.length]
          } ${styles.roundIcon}`}
          aria-hidden="true">
          <Icon />
        </span>
        <span className={styles.tileText}>
          <span className={styles.tileName}>{page.label}</span>
          {page.moduleName && (
            <span className={styles.tileModule}>{page.moduleName}</span>
          )}
        </span>
      </Link>
      {/* A sibling of the link, not inside it: a button inside an <a> is
          invalid and its click would also navigate. */}
      <button
        type="button"
        className={styles.tileRemove}
        // Disabled while a change is saving: a pin just added has no id
        // yet, so removing it now would post an add instead.
        disabled={isSaving}
        onClick={() => onRemove(page)}
        aria-label={`Remove ${page.label} from Quick access`}
        title="Remove from Quick access"
        data-testid={`quick-access-remove-${page.route}`}>
        <FiX aria-hidden="true" />
      </button>
    </div>
  );
};

const QuickAccess = ({ pages, isLoading, isSaving, onAdd, onRemove }) => (
  <section
    aria-labelledby="landing-quick-access-title"
    data-testid="landing-quick-access">
    <h2 id="landing-quick-access-title" className={styles.sectionTitle}>
      Quick access
    </h2>
    <p className={styles.sectionHint}>
      Pin up to {QUICK_ACCESS_LIMIT} pages you use most
    </p>

    <div
      className={`${styles.quickGrid}${isLoading ? ' placeholder-glow' : ''}`}>
      {isLoading ? (
        [0, 1, 2].map((key) => (
          <span
            key={key}
            className={`placeholder rounded ${styles.tileSkeleton}`}
            aria-hidden="true"
          />
        ))
      ) : (
        <>
          {pages.map((page, index) => (
            <QuickAccessTile
              key={page.route}
              page={page}
              index={index}
              isSaving={isSaving}
              onRemove={onRemove}
            />
          ))}
          {pages.length < QUICK_ACCESS_LIMIT && (
            <button
              type="button"
              className={styles.addTile}
              disabled={isSaving}
              onClick={onAdd}
              data-testid="quick-access-add">
              <FiPlus aria-hidden="true" />
              Add page
            </button>
          )}
        </>
      )}
    </div>
  </section>
);

export default QuickAccess;
