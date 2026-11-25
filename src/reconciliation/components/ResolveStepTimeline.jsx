// --- third-party packages ---
import { MdCheck } from 'react-icons/md';

// --- local ---
import styles from './ResolveStepTimeline.module.css';

/** Where a step stands - its marker, badge and connector follow it. */
export const STEP_STATE = {
  DONE: 'done',
  CURRENT: 'current',
  UPCOMING: 'upcoming',
  // A step of ONE request (RectifyAndCreate): numbered, no badge - "Now" /
  // "Next" would promise a second click that never comes.
  PLANNED: 'planned'
};

const BADGE = {
  [STEP_STATE.DONE]: 'Done',
  [STEP_STATE.CURRENT]: 'Now',
  [STEP_STATE.UPCOMING]: 'Next'
};

/**
 * The steps of a two-step resolve, top to bottom (user, 2026-11-24: "so it is
 * clearly visible"): Rectify -> Create Voucher, Create Voucher -> Accept
 * Group - and the parts of a one-request resolve (RectifyAndCreate, every step
 * PLANNED). Each step is `{ key, title, state, children }` - `children` is the
 * step's detail and may hold markup (a voucher number with its copy button).
 *
 * An ordered list, so a screen reader reads "1 of 2"; the state is said in
 * words (the badge), never by colour alone.
 */
const ResolveStepTimeline = ({ steps = [], testId = 'bank-resolve-steps' }) => (
  <ol className={styles.timeline} data-testid={testId}>
    {steps.map((step, index) => (
      <li
        key={step.key}
        className={`${styles.step} ${styles[step.state] ?? ''}`}
        data-step-state={step.state}
        aria-current={step.state === STEP_STATE.CURRENT ? 'step' : undefined}>
        <span className={styles.marker} aria-hidden="true">
          {step.state === STEP_STATE.DONE ? <MdCheck size="1rem" /> : index + 1}
        </span>
        <div className={styles.body}>
          <div className={styles.heading}>
            <span className={styles.stepNo}>Step {index + 1}</span>
            <span>{step.title}</span>
            {BADGE[step.state] && (
              <span className={styles.badge}>{BADGE[step.state]}</span>
            )}
          </div>
          {step.children && (
            <div className={styles.detail}>{step.children}</div>
          )}
        </div>
      </li>
    ))}
  </ol>
);

export default ResolveStepTimeline;
