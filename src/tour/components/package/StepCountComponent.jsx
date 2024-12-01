import { OverlayTrigger, Tooltip } from 'react-bootstrap';

export const StepCountComponent = ({
  stepData,
  step: currentStep,
  setStep,
  COLOR_CODE,
  isEnable = false,
  handlePrevious,
  handleNext
}) => {
  const handleStepChange = (targetStep) => {
    if (targetStep === currentStep) {
      return;
    } else {
      handleNext();
      setStep(targetStep);
    }

    // if (targetStep < currentStep) {
    //   handlePrevious();
    //   setStep(targetStep);
    // } else if (targetStep > currentStep) {
    //   handleNext();
    //   setStep(targetStep);
    // }
  };

  return (
    <div className="d-flex mt-2 gap-3">
      {stepData.map((item, index) => {
        const isActive = item.id === currentStep || isEnable;
        return (
          <div
            key={index}
            className="d-flex align-items-center gap-2"
            style={{ cursor: isActive ? 'pointer' : '' }}
            onClick={() => isActive && handleStepChange(item?.id)}>
            <div
              key={index}
              className="d-flex justify-content-center align-items-center"
              style={{
                width: '35px',
                height: '35px',
                aspectRatio: 1,
                backgroundColor:
                  (item.id <= currentStep && isEnable) ||
                  item.id === currentStep
                    ? 'var(--secondary)'
                    : 'white',
                color:
                  (item.id <= currentStep && isEnable) ||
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
                  fontWeight: isActive ? 'bold' : 'normal',
                  cursor: isActive ? 'pointer' : 'default'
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

