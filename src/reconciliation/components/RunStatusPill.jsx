// --- @reconciliation module ---
import {
  runStatusToneOf,
  solidRunStatusFill
} from '@reconciliation/Utils/runStatusTone';

const PILL_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.3rem',
  padding: '0.15rem 0.6rem',
  borderRadius: '999px',
  fontSize: '0.8rem',
  lineHeight: 1.4,
  whiteSpace: 'nowrap'
};

/**
 * A bank run's status as a solid pill in its own colour and icon (user,
 * 2026-10-29: "for easy visibility in the table ... color coded") - the same
 * fill as the current step of the details page's status bar, so a status
 * looks the same in the list and on the run.
 *
 * @param code the `BankReconciliationEnum/RunStatuses` member's `code`
 *             ("PendingApproval"); an unknown or missing one gets the neutral
 *             fallback, with no icon
 * @param name the text to show
 */
const RunStatusPill = ({ code, name }) => {
  if (name === null || name === undefined || name === '') return null;

  const tone = runStatusToneOf(code);
  const Icon = tone.icon;

  return (
    <span
      style={{ ...PILL_STYLE, ...solidRunStatusFill(tone) }}
      data-testid="run-status-pill"
      data-status-code={code || undefined}>
      {Icon && <Icon size="1.05em" aria-hidden="true" />}
      {name}
    </span>
  );
};

export default RunStatusPill;
