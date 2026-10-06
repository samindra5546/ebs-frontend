// --- third-party packages ---
import { Fragment } from 'react';
import {
  MdArrowForward,
  MdErrorOutline,
  MdInfoOutline,
  MdLockOutline
} from 'react-icons/md';

// --- local ---
import { SETUP_STEP_STATUS } from '../setupStatusResolver';
import { SetupStatusBadge, SetupStepCircle } from './SetupStatusBadge';
import { metaForStep, stepAnchorId } from './setupStatusMeta';
import styles from './systemSetup.module.css';

const EMPTY_DETAIL_TEXT = {
  [SETUP_STEP_STATUS.LOADING]: 'Checking…',
  [SETUP_STEP_STATUS.UNKNOWN]: 'Not available.'
};

const joinTitles = (steps) => {
  const titles = steps.map(({ number, title }) => `${number}. ${title}`);
  if (titles.length < 2) return titles.join('');
  return `${titles.slice(0, -1).join(', ')} and ${titles.at(-1)}`;
};

/**
 * Where a step's button leads. A step behind a strict gate would only open
 * onto the blocking alert, so its button goes to the first blocker instead.
 * `canOpenStep` / `onOpenStep` only read `primaryRoute`, which blockers carry.
 */
export const StepOpenButton = ({
  step,
  canOpenStep,
  onOpenStep,
  compact = false
}) => {
  const [blocker] = step.strictBlockers ?? [];
  const target = blocker ?? step;

  if (!canOpenStep(target)) {
    return (
      <span className={styles.noAccess}>
        {compact ? 'No access' : 'Your role cannot open this page.'}
      </span>
    );
  }

  let verb = 'Open';
  if (!blocker && step.status === SETUP_STEP_STATUS.COMPLETE) verb = 'View';

  let label = `${verb} ${target.title}`;
  if (blocker) label = compact ? `${blocker.title} first` : `Open ${blocker.title} first`;
  else if (compact) label = verb;

  return (
    <button
      type="button"
      className={`btn btn-sm ${verb === 'View' ? 'btn-secondary' : 'btn-primary'} d-inline-flex align-items-center gap-1`}
      data-testid={`setup-step-open-${step.key}`}
      aria-label={blocker ? `Open ${blocker.title} first` : `${verb} ${step.title}`}
      onClick={() => onOpenStep(target)}>
      {label}
      <MdArrowForward aria-hidden="true" />
    </button>
  );
};

/** Strict blockers first, then soft prerequisites, then the step's own problems. */
export const stepNotes = (step) => {
  const strict = step.strictBlockers ?? [];
  const soft = (step.waitingOn ?? []).filter((prerequisite) => !prerequisite.strict);

  const verb = strict.length > 1 ? 'are' : 'is';

  return [
    ...(strict.length
      ? [`Page blocked until ${joinTitles(strict)} ${verb} complete.`]
      : []),
    ...(soft.length ? [`Finish ${joinTitles(soft)} first.`] : []),
    ...(step.problems ?? [])
  ];
};

export const PageBlockedBadge = () => (
  <span
    className="odoo-badge odoo-badge--danger d-inline-flex align-items-center gap-1"
    title="A strict prerequisite is not complete, so this step's page shows a blocking alert.">
    <MdLockOutline aria-hidden="true" />
    Page blocked
  </span>
);

const SetupStepCard = ({ step, canOpenStep, onOpenStep }) => {
  const StepIcon = step.icon;
  const notes = stepNotes(step);
  const isComplete = step.status === SETUP_STEP_STATUS.COMPLETE;

  return (
    <article
      id={stepAnchorId(step.key)}
      className={`${styles.stepCard} ${metaForStep(step).cardClass}`}
      data-testid={`setup-step-${step.key}`}
      data-status={step.status}
      data-page-blocked={step.strictBlockers?.length > 0}
      aria-labelledby={`${stepAnchorId(step.key)}-title`}>
      <header className={styles.stepHeader}>
        <SetupStepCircle step={step} />
        <div className={styles.stepHeading}>
          <div className={styles.stepTitleRow}>
            <h3 id={`${stepAnchorId(step.key)}-title`} className={styles.stepTitle}>
              {StepIcon && <StepIcon aria-hidden="true" />}
              {step.title}
            </h3>
            <SetupStatusBadge
              status={step.status}
              step={step}
              testId={`setup-step-status-${step.key}`}
            />
            {step.strictBlockers?.length > 0 && <PageBlockedBadge />}
            {step.isLocked && (
              <span
                className="odoo-badge odoo-badge--muted d-inline-flex align-items-center gap-1"
                title="The ledger is in use, so this setting can no longer be changed.">
                <MdLockOutline aria-hidden="true" />
                Locked
              </span>
            )}
            {!step.required && (
              <span className="odoo-badge odoo-badge--muted">Optional</span>
            )}
          </div>
          {step.summary && <p className={styles.stepSummary}>{step.summary}</p>}
        </div>
      </header>

      <div className={styles.stepBody}>
        <div>
          <div className={styles.blockLabel}>Current configuration</div>
          {step.details.length ? (
            <dl className={styles.detailList}>
              {step.details.map((row) => (
                <Fragment key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </Fragment>
              ))}
            </dl>
          ) : (
            <p className={styles.emptyDetail}>
              {EMPTY_DETAIL_TEXT[step.status] ?? 'Nothing saved yet.'}
            </p>
          )}

          {notes.length > 0 && (
            <ul className={styles.problemList}>
              {notes.map((note) => (
                <li
                  key={note}
                  className={`${styles.problem} ${step.required ? '' : styles.problemMuted}`.trim()}>
                  <MdErrorOutline aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Open while there is something to do; a finished step keeps its
            instructions one click away. */}
        <details className={styles.instructions} open={!isComplete}>
          <summary>How to complete</summary>
          <ol className={styles.instructionList}>
            {(step.instructions ?? []).map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ol>
          {step.note && (
            <p className={styles.note}>
              <MdInfoOutline aria-hidden="true" />
              {step.note}
            </p>
          )}
        </details>
      </div>

      <footer className={styles.stepFooter}>
        <span className={styles.sourceLabel}>Checked via {step.sourceLabel}</span>
        <StepOpenButton
          step={step}
          canOpenStep={canOpenStep}
          onOpenStep={onOpenStep}
        />
      </footer>
    </article>
  );
};

export default SetupStepCard;
