import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import AppAsyncSelect from '../../../shared/components/inputs/AppAsyncSelect';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import StepFour from '../../components/package/StepFour';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepTwo from '../../components/package/StepTwo';
import { StepCountComponent } from './StepCountComponent';

// const COLOR_CODE = 'var(--secondary)';
const DEFAULT_FORM_DATA = {
  stepOne: {
    // status: true,
    isHajjUmrahPackage: false,
    packageCode: '',
    packageName: '',
    locationId: '',
    tourDirection: '',
    countryName: '',
    cityName: '',
    packageCategory: '',
    packageTag: '',
    tourAudiences: '',
    travelMode: '',
    packageMode: '',
    noOfNights: '',
    noOfDays: '',
    activityDuration: 0,
    packageStartDate: '',
    packageEndDate: '',
    selectionOfDays: '',
    salesChannel: '',
    packageBookingMethod: 1,
    videoLinks: [
      {
        linkUrl: ''
      }
    ]

    // image: [
    //   {
    //     isActive: true
    //   }
    // ],
  },
  stepTwo: {},
  stepThree: {
    // isItineraryShown: false,
    // itineraries: [
    //   {
    //     itineraryContents: [{}]
    //   }
    // ]
  },
  stepFour: {
    isDiscountInPercentage: true,
    isCurrentMarkupInPercentage: true
  }
};
const stepData = [
  { id: 0, name: 'Step One', Description: 'Basic Info' },
  { id: 1, name: 'Step Two', Description: 'Additional Info' },
  { id: 2, name: 'Step Three', Description: 'Itinerary' },
  { id: 3, name: 'Step Four', Description: 'Payment & Travelers Info' }
];

const CreateOrEditPackage = () => {
  const { state } = useLocation();
  const [packageId, setPackageId] = useState(state?.packageId); // works as a non-boolean flag for the edit mode
  const [selectedPackage, setSelectedPackage] = useState(null);
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  // const [runtimeBackup, setRuntimeBackup] = useState({
  //   stepTwo: null,
  //   stepThree: null,
  //   stepFour: null
  // });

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
    isLoading,
    fetchStatus
  } = useGetQuery(
    ['package_details', packageId],
    `/tourPackages/${packageId}`,
    {
      enabled: !!packageId,
      onSuccess: (res) => {
        handleFormDataSet(res);
      }
    }
  );

  const handleFormDataSet = async (_data) => {
    setFormData((prevState) => ({
      ...prevState,
      isEditMode: true,
      stepOne: {
        ...prevState.stepOne,
        packageCode: _data?.packageCode ?? '',
        packageName: _data?.packageName ?? '',
        locationId: _data?.location?.id,
        tourDirection: _data?.tourDirection,
        // cityId: _data?.city?.id,
        cityName: _data?.city?.cityName,
        countryName: _data?.country?.name,
        // countryId: _data?.country?.id,
        tourAudiences: _data?.tourAudiences,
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
        ...(_data?.videoLinks?.length
          ? {
              videoLinks: _data.videoLinks?.map((eachVideoLinkUrl) => ({
                linkUrl: eachVideoLinkUrl
              }))
            }
          : {})
        // status: _data?.isActive,
        // image: _data?.tourPackageContents?.length
        //   ? _data?.tourPackageContents?.map((item) => ({
        //       isActive: item?.isActive,
        //       position: item?.position,
        //       file: item?.path
        //     }))
        //   : [{ isActive: true }],
        // brochurePath: _data?.brochurePath ?? '',
      },
      stepTwo: {
        ...prevState.stepTwo,
        packageOverview: _data?.packageOverview ?? '',
        travelTips: _data?.travelTips ?? '', // Hotel Details
        inclusion: _data?.inclusion ?? '',
        exclusion: _data?.exclusion ?? '',
        additionalNote: _data?.additionalNote ?? '',
        disclaimer: _data?.disclaimer ?? '',
        tourShortDescription: _data?.tourShortDescription ?? '', // Tour Highlights
        adultMin: _data?.adultMin,
        adultMax: _data?.adultMax,
        childMin: _data?.childMin,
        childMax: _data?.childMax,
        infantMin: _data?.infantMin,
        infantMax: _data?.infantMax,
        noOfPeopleForDisplay: _data?.noOfPeopleForDisplay ?? '' // Suitable Customer Number
      },
      stepThree: {
        ...prevState.stepThree,
        isItineraryShown: Boolean(_data?.tourPackageItinerary?.length),
        itineraries: Array.isArray(_data?.tourPackageItinerary)
          ? _data?.tourPackageItinerary?.map((item) => {
              console.log(
                '🚀 ~ ?_data?.tourPackageItinerary?.map ~ item:',
                item
              );
              return {
                ...item,
                startTime: item?.startTime
                  ? moment(item?.startTime, 'h:mm A').format('HH:mm')
                  : '',
                endTime: item?.endTime
                  ? moment(item?.endTime, 'h:mm A').format('HH:mm')
                  : '',
                itineraryElements: item?.itineraryElements?.map(
                  (eachElement) => ({
                    label: eachElement?.iconName,
                    value: eachElement?.id
                  })
                )
                // itineraryContents: item?.itineraryContents?.map((item) => ({
                //   ...item,
                //   isActive: true,
                //   file: item?.path
                // }))
              };
            })
          : [
              {
                // itineraryContents: [{}]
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

  // const updateChildPolicyData = () => {
  //   setFormData((prevState) => ({
  //     ...prevState,
  //     stepFour: {
  //       ...prevState.stepFour,
  //       childPolicyIds: dataChildPolicy?.filter((p) =>
  //         packageDetails?.childPolicyIds?.includes(p?.value)
  //       )
  //     }
  //   }));
  // };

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

  // const handleFormSubmission = (data) => {
  //   data?.data?.data && setPackageId(data?.data?.data);
  //   if (packageId) {
  //     refetch();
  //   }
  // };

  const nextStep = () => {
    setStep((current) => current + 1);
  };

  const prevStep = (step) => {
    setStep((current) => (typeof step === 'number' ? step : current - 1));
  };

  const getFormStateValue = ({ step, key }) => {
    return formData?.[step]?.[key];
  };

  const stepForms = (props = {}) => [
    <StepOne
      key={0}
      nextStep={nextStep}
      formData={formData.stepOne}
      setFormData={setFormData}
      categories={dataPackageCategoryList}
      tags={dataPackageTagList}
      days={dataTourDayList}
      packageId={packageId}
      setPackageId={setPackageId}
      // handleFormSubmission={handleFormSubmission}
      {...props}
    />,
    <StepTwo
      key={1}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepTwo}
      setFormData={setFormData}
      // runtimeBackup={runtimeBackup}
      // setRuntimeBackup={setRuntimeBackup}
      packageId={packageId}
      // handleFormSubmission={handleFormSubmission}
      {...props}
    />,
    <StepThree
      key={2}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData.stepThree}
      setFormData={setFormData}
      getFormStateValue={getFormStateValue}
      // runtimeBackup={runtimeBackup}
      // setRuntimeBackup={setRuntimeBackup}
      packageId={packageId}
      // handleFormSubmission={handleFormSubmission}
      {...props}
    />,
    <StepFour
      key={3}
      nextStep={nextStep}
      prevStep={prevStep}
      formData={formData}
      setFormData={setFormData}
      // handleFormSubmission={handleFormSubmission}
      packageId={packageId}
      // runtimeBackup={runtimeBackup}
      // setRuntimeBackup={setRuntimeBackup}
      childPolicyData={dataChildPolicy}
      {...props}
    />
  ];

  const StepFormComponent = (props) => {
    return stepForms(props)[step];
  };

  // useEffect(() => {
  //   if (!Object.hasOwn(packageDetails, 'id') || !packageId) return;
  //   handleFormDataSet();
  // updatePackageContents(packageDetails?.tourPackageContents)
  // updateBrochure(packageDetails?.brochurePath)
  // updateItineraryContent(packageDetails?.tourPackageItinerary)
  // }, [packageDetails?.id]);

  function handlePackageDropdownSelection(newValue) {
    setPackageId(newValue !== null ? newValue.value : newValue);
    setSelectedPackage(newValue);
    newValue === null && setFormData(DEFAULT_FORM_DATA);
  }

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
      />
      <CreateOrBackToList path="/package-list" type="list" />

      <div ref={inputFormRef} />

      <StepFormComponent
        isDetailsLoading={isLoading && fetchStatus !== 'idle'}
        render={({ handleNext, handlePrevious }) => (
          <>
            <div className="d-flex justify-content-end mb-5 gap-3">
              <StepCountComponent
                stepData={stepData}
                step={step}
                setStep={setStep}
                isUnlocked={!!packageId}
                handlePrevious={handlePrevious}
                handleNext={handleNext}
              />
            </div>

            <div className="card">
              <AppCardHeader
                className="align-items-center"
                title="Search Package">
                <AppAsyncSelect
                  apiEndPoint="/tourPackages/active/packageNames"
                  labelKeyName="packageName"
                  valueKeyName="id"
                  searchKeyName="packageName"
                  onSelect={handlePackageDropdownSelection}
                  value={selectedPackage}
                />
              </AppCardHeader>
            </div>
          </>
        )}
      />

      {/* <div className="jodit-react-container">
        {isLoading && !!packageId ? (
          <div
            className="w-100 h-100 d-flex justify-content-center align-items-center"
            style={{ minHeight: '40vh' }}>
            <Loader />
          </div>
        ) : (
          <StepFormComponent
            isDetailsLoading={isLoading}
            render={({ isValid, handleNext, handlePrevious }) => (
              <>
                <div className="d-flex justify-content-end mb-5 gap-3">
                  <StepCountComponent
                    stepData={stepData}
                    step={step}
                    setStep={setStep}
                    // COLOR_CODE={COLOR_CODE}
                    // isEnable={!!state?.packageId && isValid}
                    // isEnable={packageId && isValid}
                    isEnable={packageId}
                    handlePrevious={handlePrevious}
                    handleNext={handleNext}
                  />
                </div>

                <div className="card">
                  <AppCardHeader
                    className="align-items-center"
                    title="Search Package">
                    <AppAsyncSelect
                      apiEndPoint="/tourPackages/active/packageNames"
                      labelKeyName="packageName"
                      valueKeyName="id"
                      searchKeyName="packageName"
                      onSelect={(newValue) => {
                        if (newValue !== null) {
                          setPackageId(newValue.value);
                        }
                      }}
                    />
                  </AppCardHeader>
                </div>
              </>
            )}
          />
        )}
      </div> */}
    </Fragment>
  );
};

export default CreateOrEditPackage;

