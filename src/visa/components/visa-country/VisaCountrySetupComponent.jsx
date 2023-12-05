import { useState } from 'react';
import { StepOne } from './StepOne';
import StepTwo from './StepTwo';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const COLOR_CODE = '#362465';
const defaultValue = {
  stepOne: {
    isActive: true,
    tags: [{ tagIdentifierId: '', displayPosition: '' }]
  },
  stepTwo: {
    faq: [{ serialNumber: '1', question: '', answer: '' }]
  }
};

export const VisaCountrySetupComponent = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(defaultValue);

  // console.log('VisaCountrySetupComponent-- formData', formData);

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const stepData = [
    { id: 1, name: 'Step One', Description: 'Basic Info' },
    { id: 2, name: 'Step Two', Description: 'FAQ' }
  ];

  const StepCountComponent = ({
    stepData,
    step,
    setStep,
    COLOR_CODE,
    isEditMode
  }) => {
    return (
      <div className="d-flex mt-2 gap-3">
        {' '}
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
                  <span
                    className={`${step - 1 < index + 1 && 'invisible'} ms-1`}>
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

  const StepFormComponent = () => {
    return stepForms[step - 1];
  };

  const stepForms = [
    <StepOne
      nextStep={nextStep}
      formData={formData}
      setFormData={setFormData}
    />,
    <StepTwo
      prevStep={prevStep}
      formData={formData}
      setFormData={setFormData}
    />
  ];

  return (
    <div>
      <TourPageTitle
        activeMenu={
          'Service Providing Country List / Service Providing Country Setup'
        }
        motherMenu="Visa Service Configurations"
        pageContent={
          'Service Providing Country List : Service Providing Country Setup'
        }
      />
      <div>
        <CreateOrBackToList
          path={'/visa/visa-country/list'}
          title={'Back To List'}
        />
      </div>
      <div className="d-flex justify-content-between mb-4">
        <h2>Service Providing Country Setup</h2>

        <StepCountComponent
          stepData={stepData}
          step={step}
          setStep={setStep}
          COLOR_CODE={COLOR_CODE}
          // isEditMode={!!countryId}
        />
      </div>
      <div className="jodit-react-container">
        <StepFormComponent />
      </div>
    </div>
  );
};
