import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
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
  const [itineraryImageCollection, setItineraryImageCollection] = useState({});
  /**
   * @type {ReturnType<typeof useState<"package" | "itinerary">>}
   */
  const [saveWhich, setSaveWhich] = useState(null);

  const {
    handleSubmit,
    setValue,
    getValues,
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

  const { mutate: savePackageImages, isPackageImageUpdateLoading } =
    usePostMutation('/tourPackages/save/packageImage/stepFives');

  const { mutate: saveItineraryImages, isItineraryImageUpdateLoading } =
    usePostMutation('/tourPackages/save/itineraryImage/stepFives');

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

  function getUpdatedItineraryImages() {
    if (packageWiseItinerary && itineraryImages) {
      // Picks and sets the leftover images uploaded for the last-selected itinerary
      const temp = { ...itineraryImageCollection };
      temp[packageWiseItinerary] = itineraryImages;
      return temp;
    } else {
      // No images for the last-selected itinerary, return only the stored ones
      return { ...itineraryImageCollection };
    }
  }

  function updateCentralState() {
    // // updating the data with the leftover images
    const updatedItineraryImages = getUpdatedItineraryImages();

    setFormData((prev) => ({
      ...prev,
      stepFive: {
        tourPackageContents: getValues('packageImages'),
        itineraryContents: updatedItineraryImages
      }
    }));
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
    // if (packageWiseItinerary && itineraryImages) {
    //   setItineraryImageCollection((prev) => ({
    //     ...prev,
    //     [packageWiseItinerary]: itineraryImages
    //   }));
    // }

    // Set the newly selected itinerary to the input
    hookFormChange?.(event);
  }

  function onSubmit(form) {
    const payload = new FormData();
    payload.append('packageId', packageId);

    if (saveWhich === 'package') {
      const { packageImages } = form;
      packageImages?.forEach((eachImage) => {
        payload.append('packageImages', eachImage);
      });

      savePackageImages(payload);
    } else if (saveWhich === 'itinerary') {
      payload.append('packageItineraryId', packageWiseItinerary);

      const { itineraryImages } = form;
      itineraryImages?.forEach((eachImage) => {
        payload.append('itineraryImages', eachImage);
      });

      saveItineraryImages(payload);
    }

    // const { packageImages } = formData;
    // const updatedItineraryImages = getUpdatedItineraryImages();
    // setItineraryImageCollection(updatedItineraryImages); // update the itinerary-images state on submit
    // const payload = new FormData();
    // payload.append('packageId', packageId);
    // packageImages?.forEach((eachImage) => {
    //   payload.append('packageImages', eachImage);
    // });
    // const itineraryContentList = [];
    // Object.keys(updatedItineraryImages).forEach((eachKey) => {
    //   const itineraryContent = {};
    //   itineraryContent.packageItineraryId = eachKey;
    //   itineraryContent.itineraryPaths = [];
    //   const tempImages = updatedItineraryImages[eachKey];
    //   tempImages?.forEach((eachImage) => {
    //     payload.append('itineraryImages', eachImage);
    //     itineraryContent.itineraryPaths.push(eachImage?.name);
    //   });
    //   itineraryContentList.push(itineraryContent);
    // });
    // payload.append('itineraryContents', JSON.stringify(itineraryContentList));
    // saveStep(payload);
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

              <p className="mt-2 text-primary">
                * First image will be cover image
              </p>

              <div className="d-flex justify-content-end">
                <Button
                  type="submit"
                  variant="primary"
                  className="px-5"
                  disabled={isPackageImageUpdateLoading}
                  onClick={() => {
                    setSaveWhich('package');
                  }}>
                  Update
                </Button>
              </div>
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

              <p className="mt-2 text-primary">
                * First image will be cover image
              </p>

              <div className="d-flex justify-content-end">
                <Button
                  type="submit"
                  variant="primary"
                  className="px-5"
                  disabled={
                    isItineraryImageUpdateLoading || !packageWiseItinerary
                  }
                  onClick={() => {
                    setSaveWhich('itinerary');
                  }}>
                  Update
                </Button>
              </div>
            </div>
          </div>

          <StepButtons
            handleStepBackward={stepBackward}
            // mutationType="update"
            // isMutationLoading={isLoading}
          />
        </form>
      )}
    </>
  );
};

export default StepFive;

