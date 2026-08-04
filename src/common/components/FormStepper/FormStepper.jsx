import { forwardRef, useImperativeHandle, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdCheck } from 'react-icons/md';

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
    nextLabel = 'Next',
    nextVariant = 'success',
    submitVariant = 'success',
    clearVariant = 'outline-danger',
    backVariant = 'outline-secondary',
    className = ''
  },
  ref
) {
  const [activeStep, setActiveStep] = useState(0);
  const [maxVisitedStep, setMaxVisitedStep] = useState(0);

  const lastIndex = steps.length - 1;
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
    event?.preventDefault();

    const fieldNames = currentStep?.fieldNames ?? [];
    if (fieldNames.length > 0 && typeof trigger === 'function') {
      const isValid = await trigger(fieldNames);
      if (!isValid) return;
    }
    goToStep(safeActive + 1);
  };

  const handleBack = () => setActiveStep(Math.max(safeActive - 1, 0));

  const handleClear = () =>
    onClear?.(currentStep?.fieldNames ?? [], safeActive);

  if (steps.length === 0) return null;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={`form-stepper ${className}`.trim()}>
      <ol className="form-stepper__header" aria-label="Form steps">
        {steps.map((step, index) => {
          const isDone = index < maxVisitedStep;
          const isCurrent = index === safeActive;
          const isUnlocked = index <= maxVisitedStep;

          return (
            <li
              key={step?.id ?? step?.name ?? index}
              className="form-stepper__item">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`form-stepper__connector ${
                    index <= maxVisitedStep
                      ? 'form-stepper__connector--done'
                      : ''
                  }`}
                />
              )}
              <button
                type="button"
                className={`form-stepper__circle ${
                  isCurrent ? 'form-stepper__circle--current' : ''
                } ${isDone && !isCurrent ? 'form-stepper__circle--done' : ''}`}
                onClick={() => goToStep(index)}
                disabled={!isUnlocked}
                aria-label={step?.title}
                aria-current={isCurrent ? 'step' : undefined}>
                {isDone && !isCurrent ? <MdCheck size="1.1em" /> : index + 1}
              </button>
              <span
                className={`form-stepper__label ${
                  isCurrent ? 'form-stepper__label--active' : ''
                }`}>
                {step?.title}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="form-stepper__compact">
        {`Step ${safeActive + 1} of ${steps.length} — ${currentStep?.title ?? ''}`}
      </div>

      <div className="form-stepper__body">
        {renderStep?.(currentStep, safeActive)}
      </div>

      <div className="form-stepper__footer">
        <Button
          type="button"
          size="sm"
          variant={clearVariant}
          onClick={handleClear}
          disabled={clearDisabled}>
          {clearLabel}
        </Button>

        <div className="form-stepper__actions">
          {safeActive > 0 && (
            <Button
              type="button"
              size="sm"
              variant={backVariant}
              onClick={handleBack}>
              {backLabel}
            </Button>
          )}

          {safeActive < lastIndex ? (
            <Button
              key="stepper-next"
              type="button"
              size="sm"
              variant={nextVariant}
              onClick={handleNext}>
              {nextLabel}
            </Button>
          ) : (
            <Button
              key="stepper-submit"
              type="submit"
              size="sm"
              variant={submitVariant}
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
