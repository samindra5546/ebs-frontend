import React, { useEffect, useState } from 'react';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import CustomImageUploader from '../../../shared/components/custom-uploader/custom-image-uploader/CustomImageUploader';
import { CustomSelect } from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import StepButtons from './StepButtons';
import { stepFiveSchema } from './packageSchema';

const StepFive = ({
  prevStep,
  formData,
  setFormData,
  packageId,
  render,
  isDetailsLoading
}) => {
  console.log('🚀 ~ formData:', formData);
  const [itineraryImageCollection, setItineraryImageCollection] = useState({});

  const {
    handleSubmit,
    setValue,
    control,
    watch,
    formState: { dirtyFields }
  } = useHookForm({
    schema: stepFiveSchema,
    defaultValues: {
      packageImages: formData?.tourPackageContents
    }
  });

  const { packageWiseItinerary, itineraryImages } = watch();

  const { data: dataPackageWiseItineraryDropdown } = useGetQuery(
    ['package_wise_itinerary_dropdown'],
    '/tourPackages/tourPackageItinerary',
    { enabled: !!packageId },
    { tourPackageId: packageId }
  );

  // This post/save is internally an update operation in the backend
  const { mutate: updateStep, isLoading } = usePostMutation(
    '/tourPackages/save/stepFive',
    {
      onSuccess: () => updateCentralState()
    }
  );

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

  function updateCentralState() {
    setFormData((prev) => ({ ...prev, stepFive: { ...prev.stepFive } }));
  }

  // This function maps the currently uploaded images to the previously selected itinerary id
  // After that it sets the newly selected itinerary id to the input
  function processItineraryImages(event, hookFormChange) {
    // Rendering the images of the newly selected itinerary
    const newSelectedItineraryId = event.target.value;
    setValue(
      'itineraryImages',
      itineraryImageCollection?.[newSelectedItineraryId]
    );

    // Map the currently uploaded images to the previously selected itinerary id
    if (packageWiseItinerary && itineraryImages) {
      setItineraryImageCollection((prev) => ({
        ...prev,
        [packageWiseItinerary]: itineraryImages
      }));
    }

    // if (packageWiseItinerary && itineraryImages) {
    //   const updatedItineraryContents = { ...itineraryContents };
    //   updatedItineraryContents[packageWiseItinerary] = itineraryImages;

    //   setFormData((prev) => ({
    //     ...prev,
    //     stepFour: {
    //       ...prev.stepFour,
    //       itineraryContents: updatedItineraryContents
    //     }
    //   }));
    // }

    // if (packageWiseItinerary && itineraryImages) {
    //   setFormData((prev) => ({
    //     ...prev,
    //     stepFour: {
    //       ...prev.stepFour,
    //       itineraryContents: {
    //         ...prev.stepFour.itineraryContents,
    //         [packageWiseItinerary]: itineraryImages
    //       }
    //     }
    //   }));
    // }

    // Set the newly selected itinerary to the input
    hookFormChange?.(event);
  }

  function onSubmit(formData) {
    const { packageImages } = formData;

    const updatedItineraryImages = { ...itineraryImageCollection };

    if (packageWiseItinerary && itineraryImages) {
      updatedItineraryImages[packageWiseItinerary] = itineraryImages;
      setItineraryImageCollection(updatedItineraryImages); // update the itinerary-images state on submit
    }

    const payload = new FormData();
    payload.append('packageId', packageId);

    packageImages?.forEach((eachImage) => {
      payload.append('packageImages', eachImage);
    });

    const itineraryContentList = [];

    Object.keys(updatedItineraryImages).forEach((eachKey) => {
      const itineraryContent = {};
      itineraryContent.packageItineraryId = eachKey;
      itineraryContent.itineraryPaths = [];

      const tempImages = updatedItineraryImages[eachKey];
      tempImages?.forEach((eachImage) => {
        payload.append('itineraryImages', eachImage);
        itineraryContent.itineraryPaths.push(eachImage?.name);
      });

      itineraryContentList.push(itineraryContent);
    });
    // console.log(
    //   '🚀 ~ Object.keys ~ itineraryContentList:',
    //   itineraryContentList
    // );

    payload.append('itineraryContents', JSON.stringify(itineraryContentList));
    updateStep(payload);
  }

  useEffect(() => {
    if (formData) {
      setItineraryImageCollection(formData?.itineraryContents);
    }
  }, [formData]);

  return (
    <>
      {render
        ? render({
            handleNext: () => {
              if (Object.keys(dirtyFields).length) {
                // Form is modified
                updateCentralState();
              }
            }
          })
        : null}

      {isDetailsLoading ? (
        <div
          className="w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ minHeight: '40vh' }}>
          <Loader />
        </div>
      ) : (
        <form
          className="form-valide"
          onSubmit={handleSubmit(onSubmit)}
          noValidate>
          <div className="card">
            <AppCardHeader title="Package Images" />
            <div className="card-body">
              <CustomImageUploader.Multiple
                control={control}
                name="packageImages"
              />
            </div>
          </div>

          <div className="card">
            <AppCardHeader title="Itinerary Images" />
            <div className="card-body">
              <div className="row mb-5">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="packageWiseItinerary"
                    options={dataPackageWiseItineraryDropdown}
                    label="Select Itinerary"
                    handleChange={processItineraryImages}
                  />
                </div>
              </div>

              <CustomImageUploader.Multiple
                control={control}
                name="itineraryImages"
                isDisabled={!packageWiseItinerary}
              />
            </div>
          </div>

          <StepButtons
            handleStepBackward={stepBackward}
            mutationType="update"
            isMutationLoading={isLoading}
          />
        </form>
      )}
    </>
  );
};

export default StepFive;

