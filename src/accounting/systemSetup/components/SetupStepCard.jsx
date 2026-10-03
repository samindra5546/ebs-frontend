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
import { metaFor, stepAnchorId } from './setupStatusMeta';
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

// `compact` drops the step title from the label (the table row already shows
// it); the accessible name keeps it either way.
export const StepOpenButton = ({ step, canOpen, onOpen, compact = false }) => {
  if (!canOpen) {
    return (
      <span className={styles.noAccess}>
        {compact ? 'No access' : 'Your role cannot open this page.'}
      </span>
    );
  }

  const verb = step.status === SETUP_STEP_STATUS.COMPLETE ? 'View' : 'Open';
  return (
    <button
      type="button"
      className={`btn btn-sm ${verb === 'View' ? 'btn-secondary' : 'btn-primary'} d-inline-flex align-items-center gap-1`}
      data-testid={`setup-step-open-${step.key}`}
      aria-label={`${verb} ${step.title}`}
      onClick={() => onOpen(step)}>
      {compact ? verb : `${verb} ${step.title}`}
      <MdArrowForward aria-hidden="true" />
    </button>
  );
};

/** Prerequisites first, then the step's own problems. */
export const stepNotes = (step) => [
  ...(step.waitingOn.length
    ? [`Finish ${joinTitles(step.waitingOn)} first.`]
    : []),
  ...step.problems
];

const SetupStepCard = ({ step, canOpen, onOpen }) => {
  const StepIcon = step.icon;
  const notes = stepNotes(step);
  const isComplete = step.status === SETUP_STEP_STATUS.COMPLETE;

  return (
    <article
      id={stepAnchorId(step.key)}
      className={`${styles.stepCard} ${metaFor(step.status).cardClass}`}
      data-testid={`setup-step-${step.key}`}
      data-status={step.status}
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
              testId={`setup-step-status-${step.key}`}
            />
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
                <li key={note} className={styles.problem}>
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
        <StepOpenButton step={step} canOpen={canOpen} onOpen={onOpen} />
      </footer>
    </article>
  );
};

export default SetupStepCard;
