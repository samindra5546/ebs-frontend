// --- @requisition module ---
import {
  REQUISITION_MODE_OPTIONS,
  requisitionModeOption
} from '@requisition/utils/requisitionMode';

// --- local ---
import styles from './RequisitionModeToggle.module.css';

/**
 * The Maker | Approver switch of the requisition lists (dashboard, Requisition
 * Reports), with a one-line hint of what the mode lists. Reuses the navbar's
 * segmented `.odoo-submodule-toggle`. The page supplies the inset around it.
 *
 * Test ids: `${testIdPrefix}-maker` / `${testIdPrefix}-approver`.
 */
export default function RequisitionModeToggle({
  mode,
  onChange,
  testIdPrefix = 'requisition-mode',
  className = ''
}) {
  return (
    <div className={`${styles.bar} ${className}`}>
      <div
        className="odoo-submodule-toggle"
        role="group"
        aria-label="Requisition mode">
        {REQUISITION_MODE_OPTIONS.map((option) => (
          <button
            key={option.mode}
            type="button"
            className={`odoo-submodule-toggle-btn${mode === option.mode ? ' is-selected' : ''}`}
            aria-pressed={mode === option.mode}
            data-testid={`${testIdPrefix}-${option.mode}`}
            onClick={() => option.mode !== mode && onChange(option.mode)}>
            {option.label}
          </button>
        ))}
      </div>
      <span className={styles.hint}>{requisitionModeOption(mode).hint}</span>
    </div>
  );
}
