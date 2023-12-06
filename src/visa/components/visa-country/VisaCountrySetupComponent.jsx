import { useEffect, useState } from 'react';
import { StepOne } from './StepOne';
import StepTwo from './StepTwo';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import { toast } from 'react-toastify';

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
  const { state } = useLocation();
  // console.log('state------', state);
  const [visaCountryId, setVisaCountryId] = useState('');
  console.log('visaCountryId------', visaCountryId);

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

  useEffect(() => {
    if (state) {
      visaCountryUpdateHandler(state);
    }
  }, [state]);

  // visa type update handler
  const visaCountryUpdateHandler = (data) => {
    console.log('visaCountryUpdateHandler---', data);
    setVisaCountryId(data?.visaCountryId);
    // setFormValues(data);
  };

  const { data: visaCountryDetails = {}, refetch } = useVisaQuery(
    ['visa_country_details', visaCountryId],
    `/visaCountries/${visaCountryId}`,
    {
      enabled: !!visaCountryId
    }
  );

  console.log('visaCountryDetails----', visaCountryDetails);

  useEffect(() => {
    if (!Object.hasOwn(visaCountryDetails, 'id') || !visaCountryId) return;
    handleFormDataSet();
  }, [visaCountryDetails?.id]);

  const handleFormDataSet = async () => {
    const _data = visaCountryDetails;

    // console.log('path---', _data?.imagePath);

    const imageResponse = await fetch(_data?.imagePath);
    const imageBlob = await imageResponse?.blob();
    const imageUrlObj = new URL(_data?.imagePath);
    const imageFileName = imageUrlObj.pathname.split('/').pop();
    const imageExistingFile = new File([imageBlob], imageFileName);

    const bannerResponse = await fetch(_data?.bannerPath);
    const bannerBlob = await bannerResponse?.blob();
    const bannerUrlObj = new URL(_data?.bannerPath);
    const bannerFileName = bannerUrlObj.pathname.split('/').pop();
    const bannerExistingFile = new File([bannerBlob], bannerFileName);

    setFormData((prevState) => ({
      ...prevState,
      isEditMode: true,
      stepOne: {
        ...prevState.stepOne,

        countryId: _data?.countryId,
        imageFile: imageExistingFile,
        bannerFile: bannerExistingFile,
        tags: _data?.tagIdentifierResponse?.length
          ? _data?.tagIdentifierResponse?.map((item) => ({
              tagIdentifierId: item?.tagIdentifierId,
              displayPosition: item?.displayPosition
            }))
          : [{ tagIdentifierId: '', displayPosition: '' }]
      },
      stepTwo: {
        ...prevState.stepTwo,
        faq: _data?.countryWiseFAQResponse?.length
          ? _data?.countryWiseFAQResponse?.map((item) => ({
              serialNumber: item?.serialNumber,
              question: item?.question,
              answer: item?.answer
            }))
          : [{ serialNumber: '1', question: '', answer: '' }]
      }
    }));
  };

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
          isEditMode={!!visaCountryId}
        />
      </div>
      <div className="jodit-react-container">
        <StepFormComponent />
      </div>
    </div>
  );
};
