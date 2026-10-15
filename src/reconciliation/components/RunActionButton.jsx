// --- third-party packages ---
import { Button } from 'react-bootstrap';

// --- @reconciliation module ---
import { runActionUnavailableAlert } from '@reconciliation/Utils/alerts';

/**
 * A run-level action button that is ALWAYS shown (user, 2026-10-15), so the
 * user can see what the workflow offers in every status.
 *
 * `availability` comes from Utils/runActions.js. When it is not available the
 * button is faded and marked `aria-disabled`, but NOT `disabled`: a disabled
 * `.btn` takes no clicks, and this one's click is what explains why - and
 * what to do - in runActionUnavailableAlert. It also stays in the Tab order,
 * so a keyboard user can reach the explanation too.
 *
 * `busy` (a request in flight) is a real `disabled` - nothing to explain.
 */
const RunActionButton = ({
  availability,
  label,
  busyLabel,
  icon: Icon,
  variant,
  size,
  title,
  busy = false,
  onClick,
  testId
}) => {
  const isUnavailable = availability?.available === false;

  const handleClick = () => {
    if (isUnavailable) {
      runActionUnavailableAlert({
        action: label,
        reason: availability.reason,
        next: availability.next
      });
      return;
    }
    onClick?.();
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={busy}
      aria-disabled={isUnavailable || undefined}
      title={
        isUnavailable ? `${label} is not available - click to see why` : title
      }
      style={isUnavailable ? { opacity: 0.5 } : undefined}
      onClick={handleClick}
      data-testid={testId}
      data-unavailable={isUnavailable || undefined}>
      {Icon && <Icon className="me-1" size="1.1em" aria-hidden="true" />}
      {busy && busyLabel ? busyLabel : label}
    </Button>
  );
};

export default RunActionButton;
