// --- third-party packages ---
import { MdCheckCircle } from 'react-icons/md';

// --- other modules ---
// The same tile look as the requisition dashboard's status tiles.
import tileStyles from '@requisition/components/requisition-dashboard/DashboardQuickInfo.module.css';

// --- local ---
import { QUOTATION_STATUS_TILES } from './quotationSetup.constants';
import styles from './quotationStatusTiles.module.css';

/**
 * Status tiles above the quotation list; a click filters the list by that
 * status (clicking the active one again clears it). `counts` is the
 * Quotation/StatusCount `data` object.
 */
const QuotationStatusTiles = ({ counts, activeKey, onClick }) => (
  <div className={styles.grid} role="group" aria-label="Quotation status">
    {QUOTATION_STATUS_TILES.map(({ key, label, hint, tone, icon: Icon }) => {
      const isActive = key === activeKey;

      return (
        <button
          key={key}
          type="button"
          className={`${tileStyles.tile} ${isActive ? tileStyles.tileActive : ''}`}
          aria-pressed={isActive}
          data-testid={`quotation-status-${key}`}
          onClick={() => onClick(key)}>
          <span className={tileStyles.tileHead}>
            <span
              className={`${tileStyles.icon} ${tileStyles[`icon_${tone}`]}`}
              aria-hidden="true">
              <Icon />
            </span>
            <span className={tileStyles.count}>{counts?.[key] ?? '–'}</span>
            {isActive && (
              <MdCheckCircle className={tileStyles.check} aria-hidden="true" />
            )}
          </span>
          <span className={tileStyles.label}>{label}</span>
          <span className={styles.hint}>{hint}</span>
        </button>
      );
    })}
  </div>
);

export default QuotationStatusTiles;
