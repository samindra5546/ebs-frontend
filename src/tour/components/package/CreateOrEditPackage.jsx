import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import AppAsyncSelect from '../../../shared/components/inputs/AppAsyncSelect';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { getFileFromUrl } from '../../../utilities/fileUtils';
import StepFour from '../../components/package/StepFour';
import StepOne from '../../components/package/StepOne';
import StepThree from '../../components/package/StepThree';
import StepTwo from '../../components/package/StepTwo';
import { StepCountComponent } from './StepCountComponent';
import StepFive from './StepFive';

const DEFAULT_FORM_DATA = {
  stepOne: {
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
  stepFour: {}
};
const stepData = [
  { id: 0, name: 'Step One', Description: 'Basic Info' },
  { id: 1, name: 'Step Two', Description: 'Additional Info' },
  { id: 2, name: 'Step Three', Description: 'Itinerary' },
  { id: 3, name: 'Step Four', Description: 'Payment & Travelers Info' },
  { id: 4, name: 'Step Five', Description: 'Images & Files' }
];

const CreateOrEditPackage = () => {
  const { state } = useLocation();
  const [packageId, setPackageId] = useState(state?.packageId); // works as a non-boolean flag for the edit mode
  const [selectedPackage, setSelectedPackage] = useState(null); // holds the selected object from the package list dropdown
  const inputFormRef = useRef(null);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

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

  async function convertItineraryFiles(itineraryContents) {
    const temp = {};

    const allPromises = itineraryContents?.map(async (eachContent) => {
      const id = eachContent?.packageItineraryId;
      const imageFile = await getFileFromUrl(eachContent?.path);
      if (id in temp) {
        temp[id]?.push(imageFile);
      } else {
        temp[id] = [imageFile];
      }
    });

    const singlePromise = Promise.allSettled(allPromises);
    await singlePromise;

    return temp;
  }

  async function convertPackageFiles(tourPackageContents) {
    const temp = [];

    const allPromises = tourPackageContents?.map(async (eachContent) => {
      const imageFile = await getFileFromUrl(eachContent?.path);
      temp.push(imageFile);
    });

    const singlePromise = Promise.allSettled(allPromises);
    await singlePromise;

    return temp;
  }

  const handleFormDataSet = async (_data) => {
    const itineraryContents = await convertItineraryFiles(
      _data?.itineraryContents
    );

    const tourPackageContents = await convertPackageFiles(
      _data?.tourPackageContents
    );

    setFormData((prevState) => ({
      ...prevState,
      // isEditMode: true,
      stepOne: {
        ...prevState.stepOne,
        packageCode: _data?.packageCode ?? '',
        packageName: _data?.packageName ?? '',
        locationId: _data?.location?.id,
        tourDirection: _data?.tourDirection,
        cityName: _data?.city?.cityName,
        countryName: _data?.country?.name,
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
        itineraries:
          Array.isArray(_data?.tourPackageItinerary) &&
          _data.tourPackageItinerary.length > 0
            ? _data?.tourPackageItinerary?.map((item) => ({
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
              }))
            : [
                {
                  // itineraryContents: [{}]
                }
              ]
      },
      stepFour: {
        ...prevState.stepFour,
        refundPolicyId: _data?.refundPolicy?.id,
        childPolicyIds: _data?.childPolicyId,
        otherPolicy: _data?.otherPolicy,
        cancellationText: _data?.cancellationText ?? '',
        netPrice: _data?.packageCostPricePerPerson,
        currentMarkUp:
          typeof _data?.currentMarkUp === 'number' ? _data?.currentMarkUp : '',
        discount:
          typeof _data?.generalDiscount === 'number'
            ? _data?.generalDiscount
            : '',
        isDiscountInPercentage: !!_data?.isDiscountInPercentage,
        isCurrentMarkupInPercentage: !!_data?.isCurrentMarkUpInPercentage
      },
      stepFive: {
        ...prevState.stepFive,
        itineraryContents,
        tourPackageContents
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
      formData={formData.stepOne}
      categories={dataPackageCategoryList}
      tags={dataPackageTagList}
      days={dataTourDayList}
      setPackageId={setPackageId}
      {...props}
    />,
    <StepTwo key={1} formData={formData.stepTwo} {...props} />,
    <StepThree
      key={2}
      formData={formData.stepThree}
      getFormStateValue={getFormStateValue}
      {...props}
    />,
    <StepFour
      key={3}
      formData={formData.stepFour}
      childPolicyData={dataChildPolicy}
      {...props}
    />,
    <StepFive key={4} formData={formData.stepFive} {...props} />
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
    newValue === null && setStep(0);
  }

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
        nextStep={nextStep}
        prevStep={prevStep}
        setFormData={setFormData}
        packageId={packageId}
        isDetailsLoading={isLoading && fetchStatus !== 'idle'}
        render={({ handleNext, handlePrevious }) => (
          <>
            <div className="d-flex justify-content-end mb-5 gap-3">
              <StepCountComponent
                stepData={stepData}
                step={step}
                setStep={setStep}
                isUnlocked={!!packageId}
                // handlePrevious={handlePrevious}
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
    </Fragment>
  );
};

export default CreateOrEditPackage;

