// --- third-party packages ---
import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdHistory } from 'react-icons/md';

// --- @reconciliation module ---
import BankRunLogModal from '@reconciliation/components/BankRunLogModal';

// --- local ---
import styles from './IconButton.module.css';

/**
 * Opens a run's activity log - or one line's, with `runLineId` (user,
 * 2026-10-15) - in BankRunLogModal, which it owns.
 *
 *   `variant="button"` - "Activity Log", for the run card's header;
 *   `variant="icon"`   - a bare history icon, for a line's row (the paired
 *                        Match / Mismatched tables and the Summary list; the
 *                        DataTable tabs use their own action icon instead).
 *                        A plain <button>, not a `.btn` - see
 *                        IconButton.module.css.
 *
 * No permission or status check: reading the log is covered by the page's
 * own permission, and a locked run's history is exactly what a reviewer
 * wants to read.
 */
const BankRunLogButton = ({
  runId,
  runLineId,
  subtitle,
  variant = 'icon',
  testId
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!runId) return null;

  const label = runLineId ? 'Line activity log' : 'Run activity log';

  return (
    <>
      {variant === 'button' ? (
        <Button
          type="button"
          // outline-primary like the card's other header buttons -
          // outline-secondary drew black text on the dark-mode card.
          variant="outline-primary"
          size="sm"
          onClick={() => setIsOpen(true)}
          data-testid={testId ?? 'bank-run-log'}>
          <MdHistory className="me-1" size="1.1em" aria-hidden="true" />
          Activity Log
        </Button>
      ) : (
        <button
          type="button"
          className={styles.iconButton}
          title={label}
          aria-label={label}
          onClick={() => setIsOpen(true)}
          data-testid={testId ?? 'bank-line-log'}>
          <MdHistory size="1.1rem" aria-hidden="true" />
        </button>
      )}

      {isOpen && (
        <BankRunLogModal
          runId={runId}
          runLineId={runLineId}
          subtitle={subtitle}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default BankRunLogButton;
