import moment from 'moment';
import React from 'react';
import { usePostMutation, usePutFormData } from '../../shared/api/Mutations';

const useTourPackage = ({ packageId = null, handleFormSubmission }) => {
  // Const
  const dateFormat = 'YYYY-MM-DD';

  // Hooks
  const { mutate: submitForm, isLoading: isCreateLoading } = usePostMutation(
    '/tourPackages',
    {
      onSuccess: (data) => {
        handleFormSubmission(data);
      }
    }
  );
  const { mutate: updateForm, isLoading: isUpdateLoading } = usePutFormData({
    apiEndPoint: `/tourPackages/${packageId}`,
    options: {
      onSuccess: (data) => handleFormSubmission(data)
    }
  });

  const updateStateAndSubmit = ({ data }) => {
    const {
      stepOne = {},
      stepTwo = {},
      stepThree = {},
      stepFour = {}
    } = data || {};

    const reqFormData = new FormData();

    //* Step 1
    handleStepOneData(stepOne, reqFormData, dateFormat);

    //* Step 2
    handleStepTwoData(stepTwo, reqFormData);

    /**
     * * Step 3 *
     */
    const itineraryContent = stepThree.itineraries?.map((item) => {
      const _content = item?.itineraryContents?.map((img) => {
        const isNotString = typeof img?.file !== 'string';
        if (img?.file && isNotString) {
          reqFormData.append('files', img?.file, img?.file?.name);
        }
        return {
          path: isNotString ? img?.file?.name : img?.file,
          position: img?.position,
          isActive: img?.isActive
        };
      });
      return {
        ...item,
        startTime: item?.startTime
          ? moment(item?.startTime, 'HH:mm').format('h:mm A')
          : '',
        endTime: item?.endTime
          ? moment(item?.endTime, 'HH:mm').format('h:mm A')
          : '',
        itineraryContents: _content
      };
    });
    if (
      stepThree?.itineraries?.length &&
      stepThree?.itineraries[0]?.itineraryContents?.[0]?.file
    ) {
      reqFormData.append('itinerarys', JSON.stringify(itineraryContent));
    }

    /**
     * * Step 4 *
     */
    reqFormData.append('packageCostPricePerPerson', stepFour.netPrice);
    reqFormData.append('cancellationText', stepFour?.cancellationText ?? '');
    if (stepFour.currentMarkUp) {
      // Update by Shourov - Current markup can be a fraction number
      reqFormData.append('currentMarkUp', parseFloat(stepFour.currentMarkUp));
    }

    reqFormData.append('isGeneralDiscountApplicable', !!stepFour.discount);
    reqFormData.append(
      'isDiscountInPercentage',
      stepFour?.isDiscountInPercentage
    );
    if (stepFour.discount) {
      // Update by Shourov - Discount can be a fraction number
      reqFormData.append('generalDiscount', parseFloat(stepFour.discount));
    }
    if (stepFour.refundPolicyId) {
      reqFormData.append('refundPolicyId', stepFour.refundPolicyId);
    }
    reqFormData.append('otherPolicy', stepFour?.otherPolicy ?? '');
    // if (stepFour.childPolicyIds?.length) {
    //   stepFour.childPolicyIds?.map((item) =>
    //     reqFormData.append('childPolicyIds', item?.value)
    //   );
    // } else {

    reqFormData.append('childPolicyIds', stepFour.childPolicyIds ?? '');
    // }

    if (!reqFormData.has('files')) {
      const file = new File([], 'empty.jpg', { type: 'images/jpg' });
      reqFormData.append('files', file, 'empty');
    }
    reqFormData.append(
      'isCurrentMarkUpInPercentage',
      stepFour?.isCurrentMarkupInPercentage
    );

    if (packageId) {
      updateForm(reqFormData);
    } else {
      submitForm(reqFormData);
    }
  };
  return {
    updateStateAndSubmit,
    isLoading: isCreateLoading || isUpdateLoading
  };
};

export default useTourPackage;

// Actions
const handleStepOneData = (data, reqFormData, dateFormat) => {
  const {
    status,
    suitableFor,
    tourAudiences,
    noOfNights,
    noOfDays,
    packageTag,
    packageCategory,
    packageStartDate,
    packageEndDate,
    videoLink = '',
    selectionOfDays = [],
    image = [],
    brochurePath,
    activityDuration,
    tourDay,
    ...rest
  } = data || {};

  for (const key in rest) {
    reqFormData.append(key, rest[key]);
  }

  const result = tourAudiences?.map((item) => {
    return { id: item.id, name: item.name };
  });

  reqFormData.append('isActive', status);
  reqFormData.append('tourAudienceId', suitableFor);
  reqFormData.append('tourAudiences', JSON.stringify(result));
  noOfNights && reqFormData.append('noOfNights', Number(noOfNights));
  noOfDays && reqFormData.append('noOfDays', Number(noOfDays));
  reqFormData.append(
    'packageTagIds',
    packageTag?.map((tag) => tag.value)
  );
  reqFormData.append(
    'packageCategoryIds',
    packageCategory?.map((category) => category.value)
  );
  packageStartDate &&
    reqFormData.append(
      'packageStartDate',
      moment(packageStartDate).format(dateFormat)
    );
  packageEndDate &&
    reqFormData.append(
      'packageEndDate',
      moment(packageEndDate).format(dateFormat)
    );
  // reqFormData.append('countryId', stepOne?.countryId ?? 0);
  // reqFormData.append('cityId', stepOne?.cityId ?? 0);
  reqFormData.append('videoLink', videoLink ?? '');
  reqFormData.append(
    'tourDay',
    selectionOfDays?.map((i) => i?.label)
  );
  const imgContent = image?.map((item, idx) => ({
    position: item?.position,
    isActive: item?.isActive,
    path: typeof item?.file === 'string' ? item.file : item?.file?.name
  }));
  reqFormData.append('tourContents', JSON.stringify(imgContent));
  image?.length &&
    image?.map((image) => {
      if (typeof image?.file !== 'string') {
        reqFormData.append('files', image?.file, image?.file?.name);
      }
    });
  if (brochurePath) {
    const isNoString = typeof brochurePath !== 'string';
    if (isNoString) {
      reqFormData.append('files', brochurePath, brochurePath?.name);
    }
    reqFormData.append(
      'brochurePath',
      isNoString ? brochurePath?.name.trim() : brochurePath
    );
  }

  activityDuration && reqFormData.append('activityDuration', activityDuration);
};

const handleStepTwoData = (data, reqFormData) => {
  const {
    noOfPeopleForDisplay,
    disclaimer,
    travelTips,
    packageOverview,
    inclusion,
    exclusion,
    additionalNote,
    tourShortDescription,
    ...rest
  } = data || {};
  const optionalCheckData = {
    noOfPeopleForDisplay,
    disclaimer,
    travelTips,
    packageOverview,
    inclusion,
    exclusion,
    additionalNote,
    tourShortDescription
  };

  for (const key in rest) {
    reqFormData.append(key, rest[key]);
  }

  for (const key in optionalCheckData) {
    reqFormData.append(key, optionalCheckData?.[key] ?? '');
  }
};
