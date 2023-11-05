import React, { Fragment, useEffect, useRef, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import Final from '../../components/package/Final';
import StepFour from '../../components/package/StepFour';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepTwo from '../../components/package/StepTwo';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import moment from 'moment';

const COLOR_CODE = '#362465';
const DEFAULT_FORM_DATA = {
  stepOne: {
    status: true,
    isHajjUmrahPackage: false,
    packageBookingMethod: 1,
    activityDuration: 0,
    image: [
      {
        isActive: true
      }
    ]
  },
  stepTwo: {},
  stepThree: {
    isItineraryShown: false,
    itineraries: [
      {
        itineraryContents: [{}]
      }
    ]
  },
  stepFour: {
    currentMarkUp: 0,
    discount: 0,
    iIsDiscountInPercentage: true
  }
};
const stepData = [
  { id: 1, name: 'Step One', Description: 'Basic Info' },
  { id: 2, name: 'Step Two', Description: 'Additional Info' },
  { id: 3, name: 'Step Three', Description: 'Itinerary' },
  { id: 4, name: 'Step Four', Description: 'Payment & Travelers Info' }
];

const CreateOrEditPackage = ({ packageId }) => {
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [loadingContent, setLoadingContent] = useState({
    stepOne: {
      brochure: false,
      images: false
    },
    stepThree: false
  });
  const [runtimeBackup, setRuntimeBackup] = useState({
    stepTwo: null,
    stepThree: null,
    stepFour: null
  });

  const { data: dataPackageCategoryList, refetch: refetchCategory } =
    useTourQuery(['package_category_list'], `/tourPackages/categoryDropdown`, {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName,
          hajjUmrah: entry?.hajjUmrah
        }))
    });

  const { data: dataPackageTagList, refetch: refetchTag } = useTourQuery(
    ['package_tag_list'],
    `/tourPackages/tag`,
    {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName,
          hajjUmrah: entry?.hajjUmrah
        }))
    }
  );

  const { data: dataTourDayList } = useTourQuery(
    ['tour_days_list'],
    `/tourPackages/tourDays`,
    {
      select: (res) =>
        res?.map((item) => ({
          value: item?.value,
          label: item?.name
        }))
    }
  );

  const { data: packageDetails = {}, refetch } = useTourQuery(
    ['package_details', packageId],
    `/tourPackages/${packageId}`,
    {
      enabled: !!packageId
    }
  );

  const handleFormDataSet = async () => {
    const _data = packageDetails;

    setFormData((prevState) => ({
      ...prevState,
      isEditMode: true,
      stepOne: {
        ...prevState.stepOne,
        packageCode: _data?.packageCode,
        packageName: _data?.packageName,
        locationId: _data?.location?.id,
        tourDirection: _data?.tourDirection,
        countryId: _data?.country?.id,
        cityId: _data?.city?.id,
        suitableFor: _data?.tourAudience?.id,
        travelMode: _data?.travelMode,
        packageMode: _data?.packageMode,
        noOfNights: _data?.noOfNights,
        noOfDays: _data?.noOfDays,
        activityDuration: _data?.activityDuration,
        packageStartDate: _data?.packageStartDate,
        packageEndDate: _data?.packageEndDate,
        tourDay: _data?.tourDay,
        salesChannel: _data?.salesChannel,
        packageBookingMethod: _data?.packageBookingMethod,
        isHajjUmrahPackage: _data?.isHajjUmrahPackage,
        status: _data?.isActive,
        image: _data?.tourPackageContents?.length
          ? _data?.tourPackageContents?.map((item) => ({
              isActive: item?.isActive,
              position: item?.position,
              file: item?.path
            }))
          : [{ isActive: true }],
        brochurePath: _data?.brochurePath,
        videoLink: _data?.videoLink
      },
      stepTwo: {
        ...prevState.stepTwo,
        packageOverview: _data?.packageOverview,
        inclusion: _data?.inclusion,
        exclusion: _data?.exclusion,
        travelTips: _data?.travelTips,
        additionalNote: _data?.additionalNote,
        disclaimer: _data?.disclaimer,
        adultMax: _data?.adultMax,
        adultMin: _data?.adultMin,
        childMax: _data?.childMax,
        childMin: _data?.childMin,
        infantMax: _data?.infantMax,
        infantMin: _data?.infantMin,
        noOfPeopleForDisplay: _data?.noOfPeopleForDisplay
      },
      stepThree: {
        ...prevState.stepThree,
        isItineraryShown: Boolean(_data?.tourPackageItinerary?.length),
        itineraries: _data?.tourPackageItinerary?.map((item) => {
          return {
            ...item,
            startTime: moment(item?.startTime, 'h:mm A').format('HH:mm'),
            endTime: moment(item?.endTime, 'h:mm A').format('HH:mm'),
            itineraryElementId: item?.itineraryElement?.id,
            itineraryContents: item?.itineraryContents?.map((item) => ({
              ...item,
              file: item?.path
            }))
          };
        })
      },
      stepFour: {
        ...prevState.stepFour,
        refundPolicyId: _data?.refundPolicy?.id,
        childPolicyId: _data?.childPolicyIds?.[0],
        otherPolicy: _data?.otherPolicy,
        cancellationText: _data?.cancellationText,
        netPrice: _data?.packageCostPricePerPerson,
        currentMarkUp: _data?.currentMarkUp ?? 0,
        discount: _data?.generalDiscount ?? 0,
        iIsDiscountInPercentage: !!_data?.iIsDiscountInPercentage
      }
    }));
  };

  const updateCategoriesData = () => {
    setFormData((prevState) => ({
      ...prevState,
      stepOne: {
        ...prevState.stepOne,
        packageCategory: dataPackageCategoryList?.filter((category) =>
          packageDetails?.packageCategoryIds?.includes(category?.id)
        )
      }
    }));
  };
  const updateTagsData = () => {
    setFormData((prevState) => ({
      ...prevState,
      stepOne: {
        ...prevState.stepOne,
        packageTag: dataPackageTagList?.filter((tag) =>
          packageDetails?.packageTagIds?.includes(tag?.id)
        )
      }
    }));
  };
  const updateTourDaysData = () => {
    setFormData((prevState) => ({
      ...prevState,
      stepOne: {
        ...prevState.stepOne,
        selectionOfDays: dataTourDayList?.filter((day) =>
          packageDetails?.tourDay?.includes(day?.label)
        )
      }
    }));
  };
  const updatePackageContents = async (contents = []) => {
    setLoadingContent((prevState) => ({
      ...prevState,
      stepOne: { ...prevState.stepOne, images: true }
    }));
    let images = [];
    for (let i = 0; i < contents?.length; i++) {
      try {
        const content = contents[i];
        const _item = {
          isActive: content?.isActive,
          position: content?.position,
          file: await createFile({
            path: content?.path,
            type: content?.mimeType
          })
        };
        images.push(_item);
      } catch (error) {
        console.error('content update error: ', error);
      }
    }
    if (!images.length) {
      images.push({ isActive: true });
    }
    setFormData((prevState) => ({
      ...prevState,
      stepOne: {
        ...prevState.stepOne,
        image: images
      }
    }));
    setLoadingContent((prevState) => ({
      ...prevState,
      stepOne: { ...prevState.stepOne, images: false }
    }));
  };

  const updateBrochure = async (brochurePath) => {
    setLoadingContent((prevState) => ({
      ...prevState,
      stepOne: { ...prevState.stepOne, brochure: true }
    }));
    const file = await createFile({
      path: brochurePath,
      type: 'application/pdf'
    });
    setFormData((prevState) => ({
      ...prevState,
      stepOne: {
        ...prevState.stepOne,
        brochurePath: file
      }
    }));
    setLoadingContent((prevState) => ({
      ...prevState,
      stepOne: { ...prevState.stepOne, brochure: false }
    }));
  };

  const updateItineraryContent = async (data) => {
    const isItineraryShown = Boolean(data?.length);
    if (!isItineraryShown) return;

    setLoadingContent((prevState) => ({ ...prevState, stepThree: true }));

    let itineraryItems = [];

    for (let i = 0; i < data?.length; i++) {
      const {
        itineraryDay = 0,
        itineraryTitle = '',
        description = '',
        startTime = '',
        endTime = '',
        sortOrder = 0,
        itineraryContents = []
      } = data[i];

      let images = [];
      for (let j = 0; j < itineraryContents?.length; j++) {
        const {
          mimeType = '',
          path = '',
          position = 0,
          isActive = false
        } = itineraryContents[j];

        const file = await createFile({ path, type: mimeType });

        const imageContent = {
          file,
          position,
          isActive
        };
        images.push(imageContent);
      }

      const singleItem = {
        itineraryDay,
        itineraryTitle,
        description,
        startTime,
        endTime,
        sortOrder,
        itineraryElementId: data[i]?.itineraryElement?.id,
        itineraryContents: images
      };

      itineraryItems.push(singleItem);
    }

    if (!itineraryItems.length) {
      itineraryItems.push({
        itineraryContents: [{}]
      });
    }

    setFormData((prevState) => ({
      ...prevState,
      stepThree: {
        isItineraryShown,
        itineraries: itineraryItems
      }
    }));
    setLoadingContent((prevState) => ({ ...prevState, stepThree: false }));
  };

  const createFile = async ({ path, type }) => {
    if (!path) return;
    const response = await fetch(path);
    const blob = await response.blob();
    const urlObj = new URL(path);
    const fileName = urlObj.pathname.split('/').pop();
    const existingFile = new File([blob], fileName, {
      type
    });
    return existingFile;
  };

  const handleFormSubmission = (data) => {
    // TODO: redirect user to update package
    setFormData(DEFAULT_FORM_DATA);
    setStep(1);
    if (packageId) {
      refetch();
    }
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
    <StepOne
      key={0}
      nextStep={nextStep}
      formData={formData}
      setFormData={setFormData}
      categories={dataPackageCategoryList}
      tags={dataPackageTagList}
      days={dataTourDayList}
      loadingContent={loadingContent}
    />,
    <StepTwo
      key={1}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepTwo}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      runtimeBackup={runtimeBackup}
      setRuntimeBackup={setRuntimeBackup}
    />,
    <StepThree
      key={2}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepThree}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      loadingContent={loadingContent}
      runtimeBackup={runtimeBackup}
      setRuntimeBackup={setRuntimeBackup}
    />,
    <StepFour
      key={3}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      handleFormSubmission={handleFormSubmission}
      packageId={packageId}
      runtimeBackup={runtimeBackup}
      setRuntimeBackup={setRuntimeBackup}
    />,
    <Final key={4} formData={formData} prevStep={prevStep} />
  ];

  const StepFormComponent = () => {
    return stepForms[step - 1];
  };

  useEffect(() => {
    if (!Object.hasOwn(packageDetails, 'id') || !packageId) return;
    handleFormDataSet();
    // updatePackageContents(packageDetails?.tourPackageContents)
    // updateBrochure(packageDetails?.brochurePath)
    // updateItineraryContent(packageDetails?.tourPackageItinerary)
  }, [packageDetails?.id]);

  useEffect(() => {
    if (!Object.hasOwn(packageDetails, 'id') || !packageId) return;
    if (Array.isArray(dataPackageCategoryList)) {
      updateCategoriesData();
    }
    if (Array.isArray(dataPackageTagList)) {
      updateTagsData();
    }
    if (Array.isArray(dataTourDayList)) {
      updateTourDaysData();
    }
  }, [
    packageDetails,
    dataPackageCategoryList,
    dataPackageTagList,
    dataTourDayList
  ]);

  useEffect(() => {
    refetchTag();
    refetchCategory();
  }, []);

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <div className="d-flex justify-content-between mb-3 gap-3">
        <div>
          <h2>Package Creation</h2>
        </div>
        <StepCountComponent
          stepData={stepData}
          step={step}
          setStep={setStep}
          COLOR_CODE={COLOR_CODE}
        />
      </div>
      <div className="jodit-react-container">
        <StepFormComponent />
      </div>
    </Fragment>
  );
};

export default CreateOrEditPackage;

const StepCountComponent = ({ stepData, step, setStep, COLOR_CODE }) => {
  return (
    <div className="d-flex mt-2 gap-3">
      {' '}
      {stepData.map((item, index) => (
        <div
          key={index}
          style={{ cursor: item.id <= step ? 'pointer' : '' }}
          onClick={() => item.id <= step && setStep(item?.id)}>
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
                fontWeight: item.id <= step ? 'bold' : 'normal'
              }}>
              {item.name}
              <span className={`${step - 1 < index + 1 && 'd-none'} ms-1`}>
                &gt;
              </span>
            </span>
          </OverlayTrigger>
        </div>
      ))}
    </div>
  );
};
