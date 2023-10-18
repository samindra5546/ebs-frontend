import React, { Fragment, useRef, useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import StepTwo from '../../components/package/StepTwo';
import Final from '../../components/package/Final';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepFour from '../../components/package/StepFour';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Package = () => {
  const navigate = useNavigate();
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(1);
  const [stepData, setStepdata] = useState([
    { id: 1, name: 'Step One', Description: 'Basic Info' },
    { id: 2, name: 'Step Two', Description: 'Additional Info' },
    { id: 3, name: 'Step Three', Description: 'Itinerary' },
    { id: 4, name: 'Step Four', Description: 'Payment & Travelers Info' },
  ]);

  const COLOR_CODE = '#362465';
  const DEFAULT_FORM_DATA = {
    stepOne: {
      packageBookingMethod: 1,
      image: [{}],
    },
    stepTwo: {},
    stepThree: {
      itineraries: [
        {
          imageList: [{}],
        },
      ],
    },
    stepFour: {},
  };

  console.log('My Data');

  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  const handleFormSubmission = () => {
    setFormData(DEFAULT_FORM_DATA);
    setStep(1);
    navigate('/package');
  };

  const StepCountComponent = () => {
    return (
      <div className="d-flex mt-2 gap-3">
        {' '}
        {stepData.map((item, index) =>
          item.id === step ? (
            <div key={index}>
              <span
                key={index}
                style={{
                  width: '20px',
                  aspectRatio: 1,
                  backgroundColor: COLOR_CODE,
                  color: 'white',
                  borderRadius: '50%',
                  padding: '8px 14px',
                }}
              >
                {item.id}
              </span>

              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    {' '}
                    {item.Description}
                  </Tooltip>
                }
              >
                <span style={{ marginLeft: '10px', fontWeight: 'bold' }}>{item.name} &gt;</span>
              </OverlayTrigger>
            </div>
          ) : (
            <div key={index}>
              <span
                style={{
                  width: '20px',
                  aspectRatio: 1,
                  backgroundColor: 'gray',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '8px 14px',
                  cursor: 'pointer',
                }}
                onClick={(e) => setStep(item.id)}
              >
                {item.id}
              </span>

              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    {' '}
                    {item.Description}
                  </Tooltip>
                }
              >
                <span style={{ marginLeft: '10px' }}>{item.name}</span>
              </OverlayTrigger>
            </div>
          ),
        )}
      </div>
    );
  };

  const nextStep = () => {
    setStep((current) => current + 1);
  };

  const prevStep = () => {
    setStep((current) => current - 1);
  };

  const getFormStateValue = ({ step, key }) => {
    return formData?.[step]?.[key];
  };

  const stepForms = [
    <StepOne key={0} nextStep={nextStep} formData={formData.stepOne} setFormData={setFormData} />,
    <StepTwo
      key={1}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepTwo}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
    />,
    <StepThree
      key={2}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepThree}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
    />,
    <StepFour
      key={3}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      handleFormSubmission={handleFormSubmission}
    />,
    <Final key={4} formData={formData} prevStep={prevStep} />,
  ];

  const StepFormComponent = () => {
    return stepForms[step - 1];
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Package" motherMenu="Tour" pageContent="Package" />

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Package Creation</h2>
        </div>
        <StepCountComponent />
      </div>
      <StepFormComponent />
    </Fragment>
  );
};

export default Package;
