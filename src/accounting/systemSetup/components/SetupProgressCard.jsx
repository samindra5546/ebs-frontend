// --- third-party packages ---
import {
  MdArrowForward,
  MdErrorOutline,
  MdHelpOutline,
  MdHourglassEmpty,
  MdInfoOutline,
  MdLockOutline,
  MdPriorityHigh,
  MdRefresh,
  MdTaskAlt
} from 'react-icons/md';

// --- local ---
import { SETUP_STEP_STATUS } from '../setupStatusResolver';
import { SetupStepCircle } from './SetupStatusBadge';
import { formatCheckedAt, metaFor } from './setupStatusMeta';
import styles from './systemSetup.module.css';

const headlineFor = (summary, isResolved) => {
  if (!isResolved) {
    return {
      toneClass: styles.toneLoading,
      Icon: MdHourglassEmpty,
      title: 'Checking system setup…',
      text: 'Reading the configuration status.'
    };
  }

  if (summary.isReady) {
    return {
      toneClass: styles.toneComplete,
      Icon: MdTaskAlt,
      title: 'Ready for transactions',
      text: `All ${summary.total} required setup steps are complete.`
    };
  }

  if (summary.incompleteSteps.length) {
    const unverified = summary.unknown
      ? ` ${summary.unknown} could not be checked.`
      : '';
    return {
      toneClass: styles.tonePending,
      Icon: MdPriorityHigh,
      title: 'Setup incomplete',
      text: `${summary.completed} of ${summary.total} required steps are complete.${unverified} Finish the rest before entering transactions.`
    };
  }

  return {
    toneClass: styles.toneUnknown,
    Icon: MdHelpOutline,
    title: 'Setup could not be fully verified',
    text: `${summary.completed} of ${summary.total} required steps are complete; ${summary.unknown} could not be checked.`
  };
};

const SetupProgressCard = ({
  steps,
  summary,
  isResolved,
  isFetching,
  isStatusError,
  isLedgerInUse,
  lastSettledAt,
  onRefresh,
  onSelectStep,
  onOpenStep,
  canOpenStep
}) => {
  const headline = headlineFor(summary, isResolved);
  const HeadlineIcon = headline.Icon;
  const checkedAt = formatCheckedAt(lastSettledAt);
  const { nextStep } = summary;

  return (
    <section
      className={styles.summaryCard}
      aria-labelledby="setup-summary-title"
      data-testid="setup-summary">
      <div className={styles.summaryTop}>
        <div className={styles.headline}>
          <span
            className={`${styles.headlineIcon} ${headline.toneClass}`}
            aria-hidden="true">
            <HeadlineIcon />
          </span>
          <div>
            <h2 id="setup-summary-title" className={styles.headlineTitle}>
              {headline.title}
            </h2>
            <p className={styles.headlineText}>{headline.text}</p>
          </div>
        </div>

        <div className={styles.checkedAt}>
          {checkedAt && <span>Last checked {checkedAt}</span>}
          <button
            type="button"
            className="btn btn-secondary btn-sm d-inline-flex align-items-center gap-1"
            data-testid="setup-refresh"
            disabled={isFetching}
            onClick={onRefresh}>
            <MdRefresh aria-hidden="true" />
            {isFetching ? 'Checking…' : 'Re-check'}
          </button>
        </div>
      </div>

      <progress
        className={styles.progress}
        value={summary.completed}
        // `max` must be positive; a config with no required steps is 0/1.
        max={Math.max(summary.total, 1)}
        aria-label={`${summary.completed} of ${summary.total} required setup steps complete`}
        data-testid="setup-progress"
      />

      {isResolved && nextStep && (
        <div className={styles.callout} data-testid="setup-next-step">
          <div>
            <div className={styles.calloutLabel}>Next step</div>
            <div className={styles.calloutTitle}>
              {nextStep.number}. {nextStep.title}
            </div>
            <div className="small">
              {nextStep.problems[0] ?? nextStep.summary}
            </div>
          </div>
          {canOpenStep(nextStep) ? (
            <button
              type="button"
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
              data-testid="setup-next-step-open"
              onClick={() => onOpenStep(nextStep)}>
              Open {nextStep.title}
              <MdArrowForward aria-hidden="true" />
            </button>
          ) : (
            <span className={styles.noAccess}>
              Your role cannot open this page - ask an administrator.
            </span>
          )}
        </div>
      )}

      {isStatusError && (
        <p className={styles.note} role="alert">
          <MdErrorOutline aria-hidden="true" />
          The setup status service could not be reached, so every step it
          reports is unverified and counts as not done. Re-check to try again.
        </p>
      )}

      {!isStatusError && isResolved && summary.unknown > 0 && (
        <p className={styles.note}>
          <MdInfoOutline aria-hidden="true" />
          {summary.unknown === 1
            ? '1 step could not be checked. Checks are mandatory, so it counts as not done until a re-check succeeds.'
            : `${summary.unknown} steps could not be checked. Checks are mandatory, so they count as not done until a re-check succeeds.`}
        </p>
      )}

      {isLedgerInUse && (
        <p className={styles.note}>
          <MdLockOutline aria-hidden="true" />
          The ledger already has transactions, so settings marked Locked can no
          longer be changed.
        </p>
      )}

      {/* The mandatory chain only - optional steps never count towards
          "Ready for transactions", so they are not drawn on its progress
          line. They are listed under "Good to have" below. */}
      <ol className={styles.stepper} aria-label="Setup steps">
        {steps.filter((step) => step.required).map((step) => (
          <li
            key={step.key}
            className={`${styles.stepperItem} ${
              step.status === SETUP_STEP_STATUS.COMPLETE
                ? styles.stepperItemDone
                : ''
            }`}>
            <button
              type="button"
              className={styles.stepperButton}
              data-testid={`setup-stepper-${step.key}`}
              aria-label={`Step ${step.number}, ${step.title}: ${metaFor(step.status).label}`}
              onClick={() => onSelectStep(step)}>
              <SetupStepCircle step={step} />
              <span className={styles.stepperLabel}>{step.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default SetupProgressCard;
