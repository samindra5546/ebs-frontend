// --- third-party packages ---
import {
  MdBlock,
  MdCheck,
  MdEditNote,
  MdHourglassTop,
  MdLockOpen,
  MdTaskAlt
} from 'react-icons/md';

// --- @reconciliation module ---
import { RUN_STATUS } from '@reconciliation/Utils/bankReconLines';

/** How deep each chevron's point (and the next step's notch) is. */
const ARROW = '0.6rem';

/** The approval path - Draft, Pending Approval, Completed - in order. */
const MAIN_PATH = new Set(Object.values(RUN_STATUS));

/**
 * Each status's own colour and icon (user, 2026-10-15: "use different colors
 * ... like Draft, Pending Approval"), keyed on the enum's CODE like the old
 * badge, so a renumbering on the backend cannot recolour a status:
 *   Draft - info (being worked on), Pending Approval - warning (waiting),
 *   Completed - success, Rejected - danger, Reopened - secondary.
 * The icon is what tells them apart without colour.
 *
 * `onDark`: the text a SOLID fill of that colour needs. The theme's info /
 * success / danger / secondary are too light for white text on their own
 * (info #63C2DE is about 2:1), so `solidFill` darkens them to 60% under black
 * - every one then passes 4.5:1 with white (success 5.9, info 5.2, danger
 * 6.8). Warning is the opposite: amber takes dark text as it is (about 11:1).
 * The same values in both theme variants, so one rule serves both.
 */
const TONE = {
  Draft: { color: 'var(--info)', icon: MdEditNote },
  PendingApproval: {
    color: 'var(--warning)',
    icon: MdHourglassTop,
    darkText: true
  },
  Completed: { color: 'var(--success)', icon: MdTaskAlt },
  Rejected: { color: 'var(--danger)', icon: MdBlock },
  Reopened: { color: 'var(--secondary)', icon: MdLockOpen }
};
const FALLBACK_TONE = { color: 'var(--secondary)', icon: null };

/**
 * Step fills: the CURRENT step solid in its own colour; DONE steps (earlier
 * on the approval path) a light tint of theirs, with a tick; LATER ones the
 * muted row colour, their icon still in their own colour as a hint.
 */
const solidFill = (tone) =>
  tone.darkText
    ? { backgroundColor: tone.color, color: '#212529', fontWeight: 600 }
    : {
        backgroundColor: `color-mix(in srgb, ${tone.color} 60%, #000)`,
        color: '#ffffff',
        fontWeight: 600
      };

const doneFill = (tone) => ({
  backgroundColor: `color-mix(in srgb, ${tone.color} 22%, var(--card-bg))`,
  color: 'var(--text-main)'
});

const LATER_FILL = {
  backgroundColor: 'var(--table-row-muted-bg)',
  color: 'var(--text-main)',
  opacity: 0.75
};

/** A chevron: no notch on the first step, no point on the last. */
const chevron = (isFirst, isLast) => {
  const point = isLast
    ? '100% 0, 100% 100%'
    : `calc(100% - ${ARROW}) 0, 100% 50%, calc(100% - ${ARROW}) 100%`;
  const notch = isFirst ? '' : `, ${ARROW} 50%`;
  return `polygon(0 0, ${point}, 0 100%${notch})`;
};

/**
 * The run's status as a step bar (user, 2026-10-15) - every member of
 * `BankReconciliationEnum/RunStatuses`, in value order, so the user sees
 * where the run is in the workflow at a glance:
 *   - the current status is filled in its own colour (TONE);
 *   - the approval-path statuses before it are tinted as done, with a tick;
 *   - the rest are muted.
 * Only the approval path (Draft -> Pending Approval -> Completed) counts as
 * "done"; Rejected / Reopened sit after it, outside that path. Renders
 * nothing until the enum has arrived - the card shows its badge meanwhile.
 *
 * @param statuses the RunStatuses enum rows `{ value, name, code }`
 * @param current  the run's `status` value
 */
const RunStatusBar = ({ statuses, current }) => {
  const steps = (Array.isArray(statuses) ? statuses : [])
    .filter((item) => item?.value != null)
    .sort((a, b) => Number(a.value) - Number(b.value));
  if (!steps.length) return null;

  const currentValue = Number(current);
  const currentOnPath = MAIN_PATH.has(currentValue);

  return (
    <ol
      className="d-inline-flex list-unstyled m-0 fs-12"
      style={{ maxWidth: '100%', overflowX: 'auto' }}
      aria-label="Run status"
      data-testid="bank-run-status-bar">
      {steps.map((step, index) => {
        const value = Number(step.value);
        const isCurrent = value === currentValue;
        const isDone =
          !isCurrent &&
          currentOnPath &&
          MAIN_PATH.has(value) &&
          value < currentValue;
        const tone = TONE[step.code] ?? FALLBACK_TONE;
        let fill = LATER_FILL;
        if (isCurrent) fill = solidFill(tone);
        else if (isDone) fill = doneFill(tone);
        const Icon = isDone ? MdCheck : tone.icon;
        const isFirst = index === 0;
        const isLast = index === steps.length - 1;

        return (
          <li
            key={step.value}
            aria-current={isCurrent ? 'step' : undefined}
            data-current={isCurrent || undefined}
            className="d-inline-flex align-items-center gap-1 text-nowrap"
            style={{
              ...fill,
              clipPath: chevron(isFirst, isLast),
              // Overlap so each point sits in the next step's notch, less a
              // hairline that reads as the separator.
              marginLeft: isFirst ? 0 : `calc(-${ARROW} + 2px)`,
              padding: `0.3rem ${isLast ? '0.8rem' : '1.2rem'} 0.3rem ${isFirst ? '0.8rem' : '1.3rem'}`
            }}>
            {Icon && (
              <Icon
                size="1.1em"
                aria-hidden="true"
                // A later step keeps its own colour on the icon - a hint of
                // what that status looks like before the run gets there.
                style={
                  !isCurrent && !isDone ? { color: tone.color } : undefined
                }
              />
            )}
            {step.name ?? step.code ?? step.value}
          </li>
        );
      })}
    </ol>
  );
};

export default RunStatusBar;
