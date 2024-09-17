import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import Final from '../../components/package/Final';
import StepFour from '../../components/package/StepFour';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepTwo from '../../components/package/StepTwo';
import Loader from '../../../flight/components/SharedLayouts/Loader';

const COLOR_CODE = 'var(--secondary)';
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
    ],
    noOfNights: null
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
    isDiscountInPercentage: true,
    isCurrentMarkupInPercentage: true
  }
};
const stepData = [
  { id: 1, name: 'Step One', Description: 'Basic Info' },
  { id: 2, name: 'Step Two', Description: 'Additional Info' },
  { id: 3, name: 'Step Three', Description: 'Itinerary' },
  { id: 4, name: 'Step Four', Description: 'Payment & Travelers Info' }
];

const CreateOrEditPackage = () => {
  const { state } = useLocation();
  const [packageId, setPackageId] = useState(state?.packageId);
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [runtimeBackup, setRuntimeBackup] = useState({
    stepTwo: null,
    stepThree: null,
    stepFour: null
  });

  const { data: dataPackageCategoryList, refetch: refetchCategory } =
    useGetQuery(['package_category_list'], `/tourPackages/categoryDropdown`, {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName,
          hajjUmrah: entry?.hajjUmrah,
          active: entry?.active
        }))
    });

  const { data: dataPackageTagList, refetch: refetchTag } = useGetQuery(
    ['package_tag_list'],
    `/tourPackages/tag`,
    {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName,
          hajjUmrah: entry?.hajjUmrah,
          active: entry?.active
        }))
    }
  );

  const { data: dataTourDayList } = useGetQuery(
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

  const { data: dataChildPolicy } = useGetQuery(
    ['child_policy'],
    `/childPolicies/active-all`,
    {
      select: (res) =>
        res?.map((item) => ({
          value: item?.id,
          label: item?.policyTitle
        }))
    }
  );

  const {
    data: packageDetails = {},
    refetch,
    isLoading
  } = useGetQuery(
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
        packageCode: _data?.packageCode ?? '',
        packageName: _data?.packageName ?? '',
        locationId: _data?.location?.id,
        tourDirection: _data?.tourDirection,
        cityId: _data?.city?.id,
        cityName: _data?.city?.cityName,
        countryName: _data?.country?.name,
        countryId: _data?.country?.id,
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
        brochurePath: _data?.brochurePath ?? '',
        videoLink: _data?.videoLink ?? ''
      },
      stepTwo: {
        ...prevState.stepTwo,
        packageOverview: _data?.packageOverview ?? '',
        inclusion: _data?.inclusion ?? '',
        exclusion: _data?.exclusion ?? '',
        travelTips: _data?.travelTips ?? '',
        additionalNote: _data?.additionalNote ?? '',
        disclaimer: _data?.disclaimer ?? '',
        tourShortDescription: _data?.tourShortDescription ?? '',
        adultMax: _data?.adultMax,
        adultMin: _data?.adultMin,
        childMax: _data?.childMax,
        childMin: _data?.childMin,
        infantMax: _data?.infantMax,
        infantMin: _data?.infantMin,
        noOfPeopleForDisplay: _data?.noOfPeopleForDisplay ?? ''
      },
      stepThree: {
        ...prevState.stepThree,
        isItineraryShown: Boolean(_data?.tourPackageItinerary?.length),
        itineraries: _data?.tourPackageItinerary?.length
          ? _data?.tourPackageItinerary?.map((item) => {
              return {
                ...item,
                startTime: item?.startTime
                  ? moment(item?.startTime, 'h:mm A').format('HH:mm')
                  : '',
                endTime: item?.endTime
                  ? moment(item?.endTime, 'h:mm A').format('HH:mm')
                  : '',
                itineraryElementId: item?.itineraryElement?.id,
                itineraryContents: item?.itineraryContents?.map((item) => ({
                  ...item,
                  isActive: true,
                  file: item?.path
                }))
              };
            })
          : [
              {
                itineraryContents: [{}]
              }
            ]
      },
      stepFour: {
        ...prevState.stepFour,
        refundPolicyId: _data?.refundPolicy?.id,
        childPolicyIds: _data?.childPolicyIds,
        otherPolicy: _data?.otherPolicy,
        cancellationText: _data?.cancellationText ?? '',
        netPrice: _data?.packageCostPricePerPerson,
        currentMarkUp:
          typeof _data?.currentMarkUp === 'number'
            ? _data?.currentMarkUp
            : undefined,
        discount:
          typeof _data?.generalDiscount === 'number'
            ? _data?.generalDiscount
            : undefined,
        isDiscountInPercentage: !!_data?.isDiscountInPercentage,
        isCurrentMarkupInPercentage: !!_data?.isCurrentMarkUpInPercentage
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
  const updateChildPolicyData = () => {
    setFormData((prevState) => ({
      ...prevState,
      stepFour: {
        ...prevState.stepFour,
        childPolicyIds: dataChildPolicy?.filter((p) =>
          packageDetails?.childPolicyIds?.includes(p?.value)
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

  const handleFormSubmission = (data) => {
    data?.data?.data && setPackageId(data?.data?.data);
    // TODO: redirect user to update package
    setStep(1);
    if (packageId) {
      refetch();
    }
    // scrollToForm();
  };

  const nextStep = () => {
    setStep((current) => current + 1);
    // scrollToForm();
  };

  const prevStep = (step) => {
    setStep((current) => (typeof step === 'number' ? step : current - 1));
    // scrollToForm();
  };

  const getFormStateValue = ({ step, key }) => {
    return formData?.[step]?.[key];
  };

  const stepForms = (props = {}) => [
    <StepOne
      key={0}
      nextStep={nextStep}
      formData={formData}
      setFormData={setFormData}
      categories={dataPackageCategoryList}
      tags={dataPackageTagList}
      days={dataTourDayList}
      packageId={packageId}
      handleFormSubmission={handleFormSubmission}
      {...props}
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
      packageId={packageId}
      handleFormSubmission={handleFormSubmission}
      {...props}
    />,
    <StepThree
      key={2}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepThree}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      runtimeBackup={runtimeBackup}
      setRuntimeBackup={setRuntimeBackup}
      packageId={packageId}
      handleFormSubmission={handleFormSubmission}
      {...props}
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
      childPolicyData={dataChildPolicy}
      {...props}
    />,
    <Final key={4} formData={formData} prevStep={prevStep} />
  ];

  const StepFormComponent = (props) => {
    return stepForms(props)[step - 1];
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
    // if (Array.isArray(dataChildPolicy)) {
    //   updateChildPolicyData();
    // }
    if (Array.isArray(dataTourDayList)) {
      updateTourDaysData();
    }
  }, [
    packageDetails,
    dataPackageCategoryList,
    dataPackageTagList,
    dataTourDayList,
    dataChildPolicy
  ]);

  useEffect(() => {
    refetchTag();
    refetchCategory();
  }, []);

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !packageId
            ? 'Package List / Package Setup'
            : 'Package List / Update Package '
        }
        motherMenu="Package"
        pageContent={'Package'}
      />
      <CreateOrBackToList path="/package-list" type="list" />

      <div ref={inputFormRef} />

      <div className="jodit-react-container">
        {isLoading && !!packageId ? (
          <div
            className="w-100 h-100 d-flex justify-content-center align-items-center"
            style={{ minHeight: '40vh' }}>
            <Loader />
          </div>
        ) : (
          <>
            <StepFormComponent
              render={({ isValid, triggerSubmit, triggerPrevious }) => (
                <div className="d-flex justify-content-end mb-5 gap-3">
                  <StepCountComponent
                    stepData={stepData}
                    step={step}
                    setStep={setStep}
                    COLOR_CODE={COLOR_CODE}
                    isEnable={!!state?.packageId && isValid}
                    triggerPrevious={triggerPrevious}
                    triggerSubmit={triggerSubmit}
                  />
                </div>
              )}
            />
          </>
        )}
      </div>
    </Fragment>
  );
};

export default CreateOrEditPackage;

const StepCountComponent = ({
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
            style={{ cursor: isActive ? 'pointer' : '' }}
            onClick={() => isActive && handleStepChange(item?.id)}>
            <span
              key={index}
              style={{
                width: '20px',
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

