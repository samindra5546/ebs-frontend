import React, { Fragment, useRef, useState } from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useLocation } from 'react-router';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { VisaServiceCreationStepOne } from './form-step-components/visa-service-creation-step-one.component';
import { VisaServiceCreationStepTwo } from './form-step-components/visa-service-creation-step-two.component';

const COLOR_CODE = '#362465';
const stepData = [
  { id: 1, name: 'Step One', Description: 'Setup and Payment' },
  { id: 2, name: 'Step Two', Description: 'Guidelines' }
];

export const VisaServiceCreationSetup = () => {
  const { state } = useLocation();
  const visaService = state?.visaService;

  const button1Ref = useRef(null);
  const buttonstep1Ref = useRef(null);
  const buttonstep2Ref = useRef(null);

  const [step, setStep] = useState(1);
  const prevStep = () => {
    setStep((current) => current - 1);
  };
  const nextStep = () => {
    setStep((current) => current + 1);
  };
  const handleButtonClick = () => {
    buttonstep1Ref.current.click();

  };
  const handleSecondButtonClick = () => {
    buttonstep2Ref.current.click();

  };

  const [formData, setFormData] = useState({});

  const stepForms = [
    <VisaServiceCreationStepOne
      key={0}
      formData={formData}
      setFormData={setFormData}
      nextStep={nextStep}
      buttonstep1Ref={buttonstep1Ref}
    />,
    <VisaServiceCreationStepTwo
      key={1}
      formData={formData}
      setFormData={setFormData}
      prevStep={prevStep}
      buttonstep2Ref={buttonstep2Ref}
    />
  ];

  const StepFormComponent = () => {
    return stepForms[step - 1];
  };
  console.log({ formData });

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !visaService?.id
            ? 'Visa Service List / Country Wise Visa Service Creation'
            : 'Visa Service List / Country Wise Visa Service Update'
        }
        motherMenu="Visa Service"
      />
      <CreateOrBackToList path="/visa/visa-service/list" title="Back to List" />

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Country Wise Visa Service Creation</h2>
        </div>
        <StepCountComponent
          stepData={stepData}
          step={step}
          setStep={setStep}
          COLOR_CODE={COLOR_CODE}
          isEditMode={!!visaService?.id}
        />
      </div>
      <div className="jodit-react-container">
        <StepFormComponent />
        {step === 1 ? (
          <div className="d-flex justify-content-end">
            <Button
              variant="secondary"
              ref={button1Ref}
              type="submit"
              className="px-5"
              onClick={() => {
                handleButtonClick();
              }}>
              Continue
            </Button>
          </div>
        ) : (
          <div className="d-flex justify-content-end gap-2">
            <Button
              variant="secondary"
              type="submit"
              className="px-5"
              onClick={() => {
                handleSecondButtonClick();
              }}>
              Save
            </Button>
            <Button
              style={{
                background: 'white',
                color: 'black'
              }}
              variant="secondary"
              type="submit"
              className="px-5"
              onClick={prevStep}>
              Previous
            </Button>
          </div>
        )}
      </div>
    </Fragment>
  );
};

const StepCountComponent = ({
  stepData,
  step,
  setStep,
  COLOR_CODE,
  isEditMode
}) => {
  return (
    <div className="d-flex mt-2 gap-3">
      {stepData.map((item, index) => {
        const isActive = isEditMode || item.id <= step;
        return (
          <div
            key={index}
            style={{ cursor: isActive ? 'pointer' : '' }}
            onClick={() => isActive && setStep(item?.id)}>
            <span
              key={index}
              style={{
                width: '20px',
                aspectRatio: 1,
                backgroundColor: item.id <= step ? COLOR_CODE : 'white',
                color: item.id <= step ? 'white' : 'gray',
                borderRadius: '50%',
                padding: '8px 14px',
                fontWeight: 'bold'
              }}>
              {item.id}
            </span>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  {' '}
                  {item.Description}
                </Tooltip>
              }>
              <span
                style={{
                  marginLeft: '10px',
                  fontWeight: isActive ? 'bold' : 'normal'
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
