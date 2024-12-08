import { OverlayTrigger, Tooltip } from 'react-bootstrap';

export const StepCountComponent = ({
  stepData,
  step: currentStep,
  setStep,
  isUnlocked = false, // flag that indicates wheather all the steps should be unlocked or not.
  handleNext
}) => {
  const handleStepChange = (targetStep) => {
    handleNext();
    setStep(targetStep);
  };

  return (
    <div className="d-flex mt-2 gap-3">
      {stepData.map((item, index) => {
        // const isActive = item.id === currentStep || isEnable;
        return (
          <div
            key={index}
            className="d-flex align-items-center gap-2"
            {...(isUnlocked && currentStep !== item?.id
              ? {
                  style: {
                    cursor:
                      isUnlocked && currentStep !== item?.id
                        ? 'pointer'
                        : 'default'
                  },
                  onClick: () => isUnlocked && handleStepChange(item?.id)
                }
              : {})}>
            <div
              key={index}
              className="d-flex justify-content-center align-items-center"
              style={{
                width: '35px',
                height: '35px',
                // aspectRatio: 1,
                backgroundColor:
                  (item.id <= currentStep && isUnlocked) ||
                  item.id === currentStep
                    ? 'var(--secondary)'
                    : 'white',
                color:
                  (item.id <= currentStep && isUnlocked) ||
                  item.id === currentStep
                    ? 'white'
                    : 'gray',
                borderRadius: '50%',
                fontWeight: 'bold'
              }}>
              {item.id + 1}
            </div>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  {' '}
                  {item.Description}
                </Tooltip>
              }>
              <span
                className="user-select-none"
                style={{
                  fontWeight:
                    isUnlocked || currentStep === item?.id ? 'bold' : 'normal'
                }}>
                {item.name}
                <span className={`${currentStep <= index && 'invisible'} ms-1`}>
                  &gt;
                </span>
              </span>
            </OverlayTrigger>
          </div>
        );
      })}
    </div>
  );
};

