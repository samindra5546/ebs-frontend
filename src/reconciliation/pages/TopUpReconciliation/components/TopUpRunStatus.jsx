// --- third-party packages ---
import { MdCheck } from 'react-icons/md';

// --- local ---
import { RUN_STATUS, runStatusToneOf, solidFill } from '../utils/topUpRun';

const ARROW = '0.6rem';
const MAIN_PATH = [
  RUN_STATUS.UPLOADED,
  RUN_STATUS.DRAFT,
  RUN_STATUS.PENDING_APPROVAL,
  RUN_STATUS.APPROVED,
  RUN_STATUS.PROCESSED
];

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

const LATER_FILL = {
  backgroundColor: 'var(--table-row-muted-bg)',
  color: 'var(--text-main)',
  opacity: 0.75
};

const doneFill = (tone) => ({
  backgroundColor: `color-mix(in srgb, ${tone.color} 22%, var(--card-bg))`,
  color: 'var(--text-main)'
});

const chevron = (isFirst, isLast) => {
  const point = isLast
    ? '100% 0, 100% 100%'
    : `calc(100% - ${ARROW}) 0, 100% 50%, calc(100% - ${ARROW}) 100%`;
  const notch = isFirst ? '' : `, ${ARROW} 50%`;
  return `polygon(0 0, ${point}, 0 100%${notch})`;
};

export const TopUpStatusPill = ({ code, name }) => {
  if (!name) return null;
  const tone = runStatusToneOf(code);
  const Icon = tone.icon;
  return (
    <span style={{ ...PILL_STYLE, ...solidFill(tone) }}>
      {Icon && <Icon size="1.05em" aria-hidden="true" />}
      {name}
    </span>
  );
};

export const TopUpRunStatusBar = ({ statuses, current }) => {
  const currentValue = Number(current);
  const isCancelled = currentValue === RUN_STATUS.CANCELLED;
  const steps = (Array.isArray(statuses) ? statuses : [])
    .filter(
      (item) =>
        MAIN_PATH.includes(Number(item.value)) ||
        (isCancelled && Number(item.value) === RUN_STATUS.CANCELLED)
    )
    .sort((a, b) => Number(a.value) - Number(b.value));
  if (!steps.length) return null;

  return (
    <ol
      className="d-inline-flex list-unstyled m-0 fs-12"
      style={{ maxWidth: '100%', overflowX: 'auto' }}
      aria-label="Reconciliation status">
      {steps.map((step, index) => {
        const value = Number(step.value);
        const isCurrent = value === currentValue;
        const isDone =
          !isCurrent &&
          !isCancelled &&
          MAIN_PATH.includes(value) &&
          value < currentValue;
        const tone = runStatusToneOf(step.code);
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
            className="d-inline-flex align-items-center gap-1 text-nowrap"
            style={{
              ...fill,
              clipPath: chevron(isFirst, isLast),
              marginLeft: isFirst ? 0 : `calc(-${ARROW} + 2px)`,
              padding: `0.3rem ${isLast ? '0.8rem' : '1.2rem'} 0.3rem ${isFirst ? '0.8rem' : '1.3rem'}`
            }}>
            {Icon && (
              <Icon
                size="1.1em"
                aria-hidden="true"
                style={
                  !isCurrent && !isDone ? { color: tone.color } : undefined
                }
              />
            )}
            {step.name ?? step.code}
          </li>
        );
      })}
    </ol>
  );
};
