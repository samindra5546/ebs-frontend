import React, { Fragment, useState } from 'react';
// import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { VisaServiceCreationStepOne } from './form-step-components/visa-service-creation-step-one.component';
import { VisaServiceCreationStepTwo } from './form-step-components/visa-service-creation-step-two.component';
import { scrollToTopOnAction } from '../../../utilities/helperUtils';

const COLOR_CODE = '#362465';
const stepData = [
  { id: 1, name: 'Setup and Pricing' },
  { id: 2, name: 'Guidelines' }
];

const VisaServiceCreationSetup = () => {
  const { state } = useLocation();
  const visaService = state?.visaService;

  const [formData, setFormData] = useState({
    visaServiceName: '',
    validity: '',
    maxStay: '',
    disclaimer: '',
    processingTime: '',
    salesChannel: 6,
    visaFeePerPerson: 0,
    serviceChargePerPerson: 0,
    totalChargePerPersonInWeb: 0,
    visaModeId: '',
    visaTypeId: '',
    visaEntryTypeId: '',
    visaCountryId: '',
    isActive: true,
    applicationGuideline: '',
    whoCanApply: '',
    requiredDocuments: '',
    additionalInformation: '',
    policy: ''
  });
  const [step, setStep] = useState(1);
  const prevStep = () => {
    setStep((current) => current - 1);
  };
  const nextStep = () => {
    setStep((current) => current + 1);
  };

  const stepForms = [
    <VisaServiceCreationStepOne
      state={state}
      key={0}
      formData={formData}
      setFormData={setFormData}
      nextStep={nextStep}
    />,
    <VisaServiceCreationStepTwo
      state={state}
      key={1}
      formData={formData}
      setFormData={setFormData}
      prevStep={prevStep}
    />
  ];

  const StepFormComponent = () => {
    scrollToTopOnAction();
    return stepForms[step - 1];
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !visaService?.id
            ? 'Visa Service List / Country Wise Visa Service Creation'
            : 'Visa Service List / Country Wise Visa Service Update'
        }
        motherMenu="Visa Service"
      />
      <div className="mb-4">
        <CreateOrBackToList path="/visa-service-list" type={'list'} />
      </div>

      <div className="d-flex justify-content-end mb-5">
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

            {/* enable OverlayTrigger if the tooltip is needed */}
            {/* <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  {' '}
                  {item.Description}
                </Tooltip>
              }> */}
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
            {/* </OverlayTrigger> */}
          </div>
        );
      })}
    </div>
  );
};
export default VisaServiceCreationSetup;

