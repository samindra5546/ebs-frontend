import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheck } from 'react-icons/md';
import styles from './FormStepper.module.css';

/**
 * Presentational multi-step form wrapper.
 *
 * Owns only the step index and how far the user has reached. It does NOT
 * create a useForm and does NOT render fields - the parent keeps ownership of
 * the form and renders each step's field grid through `renderStep`. That split
 * is what lets forms with very different field sets (Supplier, Customer,
 * Employee) share this component.
 */
const FormStepper = forwardRef(function FormStepper(
  {
    steps = [],
    renderStep,
    trigger,
    onSubmit,
    onClear,
    clearDisabled = false,
    submitDisabled = false,
    submitLabel = 'Submit',
    clearLabel = 'Clear',
    backLabel = 'Back',
    nextLabel = 'Next'
  },
  ref
) {
  const [activeStep, setActiveStep] = useState(0);
  const [maxVisitedStep, setMaxVisitedStep] = useState(0);

  const lastIndex = steps.length - 1;
  // Steps can disappear between renders (conditional visibility), so never
  // trust activeStep to still be in range.
  const safeActive = Math.min(Math.max(activeStep, 0), Math.max(lastIndex, 0));
  const currentStep = steps[safeActive];

  const goToStep = (index) => {
    if (index < 0 || index > lastIndex) return;
    setActiveStep(index);
    setMaxVisitedStep((prev) => Math.max(prev, index));
  };

  useImperativeHandle(
    ref,
    () => ({
      goToStep,
      goToStepByName: (name) => {
        const index = steps.findIndex((step) => step?.name === name);
        if (index >= 0) goToStep(index);
      },
      activeStep: safeActive
    }),
    [steps, safeActive, lastIndex]
  );

  const handleNext = async (event) => {
    // Next and Submit render at the same position, so React reuses one DOM
    // node and only mutates its `type`. Advancing to the last step flips this
    // very button to type="submit" before the browser evaluates the click's
    // default action - which then submits the form. Cancel it synchronously,
    // before the first await. The distinct `key`s below are the second guard.
    event?.preventDefault();

    const fieldNames = currentStep?.fieldNames ?? [];
    if (fieldNames.length > 0 && typeof trigger === 'function') {
      const isValid = await trigger(fieldNames);
      if (!isValid) return;
    }
    goToStep(safeActive + 1);
  };

  const handleBack = () => setActiveStep(Math.max(safeActive - 1, 0));

  // Clears only the CURRENT step's fields and stays on that step. The parent
  // decides how - it owns the form. Passing no names would mean "everything",
  // which is what the modal's own close handler does, not this button.
  const handleClear = () => onClear?.(currentStep?.fieldNames ?? [], safeActive);

  if (steps.length === 0) return null;

  return (
    <form onSubmit={onSubmit} noValidate>
      <ol className={styles.header} aria-label="Form steps">
        {steps.map((step, index) => {
          // A step counts as completed once the user has advanced past it.
          const isDone = index < maxVisitedStep;
          const isCurrent = index === safeActive;
          const isUnlocked = index <= maxVisitedStep;

          return (
            <li key={step?.id ?? step?.name ?? index} className={styles.item}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`${styles.connector} ${
                    index <= maxVisitedStep ? styles.connectorDone : ''
                  }`}
                />
              )}
              <button
                type="button"
                className={`${styles.circle} ${isCurrent ? styles.current : ''} ${
                  isDone && !isCurrent ? styles.done : ''
                }`}
                onClick={() => goToStep(index)}
                disabled={!isUnlocked}
                aria-label={step?.title}
                aria-current={isCurrent ? 'step' : undefined}>
                {isDone && !isCurrent ? <MdCheck size="1.1em" /> : index + 1}
              </button>
              <span
                className={`${styles.label} ${isCurrent ? styles.labelActive : ''}`}>
                {step?.title}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={styles.compact}>
        {`Step ${safeActive + 1} of ${steps.length} — ${currentStep?.title ?? ''}`}
      </div>

      <div className={styles.body}>{renderStep?.(currentStep, safeActive)}</div>

      <div className={styles.footer}>
        <Button
          type="button"
          size="sm"
          variant="outline-danger"
          onClick={handleClear}
          disabled={clearDisabled}>
          {clearLabel}
        </Button>

        <div className={styles.footerActions}>
          {safeActive > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline-secondary"
              onClick={handleBack}>
              {backLabel}
            </Button>
          )}

          {safeActive < lastIndex ? (
            <Button
              key="stepper-next"
              type="button"
              size="sm"
              variant="primary"
              onClick={handleNext}>
              {nextLabel}
            </Button>
          ) : (
            <Button
              key="stepper-submit"
              type="submit"
              size="sm"
              variant="success"
              disabled={submitDisabled}>
              {submitLabel}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
});

export default FormStepper;
