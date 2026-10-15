// --- third-party packages ---
import { MdContentCopy } from 'react-icons/md';

// --- other modules ---
import copyToClipboard from '@accounting/utilities/AccCopyToClipBoard';

// --- local ---
import styles from './IconButton.module.css';

/**
 * "Ref. ABC-123 [copy]" - a value the user will copy to search with
 * elsewhere, e.g. a bank reference on the Summary tab (user, 2026-10-15).
 * Copies with the voucher screens' "Copied" toast (copyToClipboard). The
 * value is a text node, never markup; renders nothing without one.
 *
 * @param label     shown before the value ("Ref.") - also names it for the
 *                  copy button's accessible label
 * @param ariaLabel what the copy button copies, when `label` is too terse
 */
const CopyValue = ({ label, value, ariaLabel, className = '', testId }) => {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const text = String(value);

  return (
    <span
      className={`d-inline-flex align-items-center gap-1 text-break ${className}`}
      data-testid={testId}>
      {label && <span className="text-muted">{label}</span>}
      <span className="fw-semibold">{text}</span>
      <button
        type="button"
        className={styles.iconButton}
        title="Copy"
        aria-label={ariaLabel ?? `Copy ${label ?? ''} ${text}`.trim()}
        onClick={() => copyToClipboard(text)}>
        <MdContentCopy size="0.95rem" aria-hidden="true" />
      </button>
    </span>
  );
};

export default CopyValue;
