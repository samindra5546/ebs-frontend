import React, { Fragment, useRef, useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import StepTwo from '../../components/package/StepTwo';
import Final from '../../components/package/Final';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepFour from '../../components/package/StepFour';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const Package = () => {
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(1);
  const [stepData, setStepdata] = useState([
    { id: 1, name: 'Step One', Description: 'Basic Info' },
    { id: 2, name: 'Step Two', Description: 'Additional Info' },
    { id: 3, name: 'Step Three', Description: 'Itinerary' },
    { id: 4, name: 'Step Four', Description: 'Payment & Travelers Info' },
  ]);

  const COLOR_CODE = '#362465';

  const [formData, setFormData] = useState({
    stepOne: {
      image: [{}]
    },
    stepTwo: {},
    stepThree: {
      itineraries: [
        {
          imageList: [{}]
        }
      ]
    },
    stepFour: {
      netPrice: 0,
      currentMarkup: 0,
      discount: 0
    },
  });
  console.log("🚀 ~ file: Package.jsx:30 ~ Package ~ formData:", formData)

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

  console.log('firstformData', formData);

  const nextStep = () => {
    setStep((current) => current + 1);
  };

  const prevStep = () => {
    setStep((current) => current - 1);
  };

  const getFormStateValue = ( {step, key} ) => {
    return formData?.[step]?.[key]
  }

  let jsxStep;

  switch (step) {
    case 1:
      jsxStep = (
        <div>
          <StepOne nextStep={nextStep} formData={formData.stepOne} setFormData={setFormData} />
        </div>
      );

      break;
    case 2:
      jsxStep = (
        <div>
          <StepTwo nextStep={nextStep} prevStep={prevStep} formData={formData.stepTwo} setFormData={setFormData} getFormStateValue={getFormStateValue} />
        </div>
      );

      break;
    case 3:
      jsxStep = (
        <div>
          <StepThree nextStep={nextStep} prevStep={prevStep} formData={formData.stepThree} setFormData={setFormData} getFormStateValue={getFormStateValue} />
        </div>
      );

      break;
    case 4:
      jsxStep = (
        <div>
          <StepFour nextStep={nextStep} prevStep={prevStep} formData={formData.stepFour} setFormData={setFormData} getFormStateValue={getFormStateValue} />
        </div>
      );

      break;
    default:
      jsxStep = (
        <div>
          <Final formData={formData} prevStep={prevStep} />
        </div>
      );
      break;
  }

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

      <div>{jsxStep}</div>
    </Fragment>
  );
};

export default Package;
