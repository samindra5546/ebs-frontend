import { OverlayTrigger, Tooltip } from 'react-bootstrap';

export const StepCountComponent = ({
  stepData,
  step,
  setStep,
  COLOR_CODE,
  isEnable = false,
  triggerPrevious,
  triggerSubmit
}) => {
  const handleStepChange = (id) => {
    if (id === step) return;
    if (id < step) {
      triggerPrevious(id);
    } else if (id > step) {
      triggerSubmit();
      setStep(id - 1);
    }
  };
  return (
    <div className="d-flex mt-2 gap-3">
      {' '}
      {stepData.map((item, index) => {
        const isActive = item.id === step || isEnable;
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
                  (item.id <= step && isEnable) || item.id === step
                    ? COLOR_CODE
                    : 'white',
                color:
                  (item.id <= step && isEnable) || item.id === step
                    ? 'white'
                    : 'gray',
                borderRadius: '50%',
                fontWeight: 'bold'
              }}>
              {item.id}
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
                <span className={`${step - 1 < index + 1 && 'invisible'} ms-1`}>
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

