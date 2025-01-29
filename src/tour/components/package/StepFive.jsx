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
  const acceptedFileTypes = {
    'image/jpeg': [],
    'image/png': [],
    'image/jpg': []
  };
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
    usePostMutation('/tourPackages/save/packageImage/stepFive', {
      onSuccess: () => {
        updateCentralState();
      }
    });

  const { mutate: saveItineraryImages, isItineraryImageUpdateLoading } =
    usePostMutation('/tourPackages/save/itineraryImage/stepFive', {
      onSuccess: () => {
        updateCentralState();
      }
    });

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

  function getUpdatedItineraryImages() {
    if (packageWiseItinerary && itineraryImages) {
      // Picks up and sets the leftover images uploaded for the last-selected itinerary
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

  function processItineraryImages(event, hookFormChange) {
    // Rendering the images of the selected itinerary
    const newSelectedItineraryId = event.target.value;
    setValue(
      'itineraryImages',
      itineraryImageCollection?.[newSelectedItineraryId]
    );

    // Set the selected itinerary to the input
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
                btnClassName="mx-auto"
                acceptedFileTypes={acceptedFileTypes}
              />

              <div className="d-flex justify-content-between align-items-center mt-5">
                <p className="mt-2 text-primary">
                  * First image will be cover image
                </p>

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
                  {Array.isArray(dataPackageWiseItineraryDropdown) &&
                  dataPackageWiseItineraryDropdown.length > 0 ? (
                    <CustomSelect
                      control={control}
                      name="packageWiseItinerary"
                      options={dataPackageWiseItineraryDropdown}
                      label="Select Itinerary"
                      handleChange={processItineraryImages}
                    />
                  ) : (
                    <h5>No itineraries found.</h5>
                  )}
                </div>
              </div>

              <CustomImageUploader.Multiple
                control={control}
                name="itineraryImages"
                isDisabled={!packageWiseItinerary}
                btnClassName="mx-auto"
                acceptedFileTypes={acceptedFileTypes}
              />

              <div className="d-flex justify-content-between align-items-center mt-5">
                <p className="mt-2 text-primary">
                  * First image will be cover image
                </p>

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

          <StepButtons handleStepBackward={stepBackward} />
        </form>
      )}
    </>
  );
};

export default StepFive;

