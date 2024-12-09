import React, { useState } from 'react';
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
  nextStep,
  formData,
  setFormData,
  packageId,
  render,
  isDetailsLoading
}) => {
  const [itineraryImageList, setItineraryImageList] = useState([]);

  const {
    handleSubmit,
    setValue,
    getValues,
    control,
    watch,
    trigger,
    formState: { errors, isValid, dirtyFields }
  } = useHookForm({
    schema: stepFiveSchema,
    defaultValues: formData
  });

  const { packageWiseItinerary } = watch();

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
      onSuccess: () => stepForward()
    }
  );

  function stepForward() {
    updateCentralState();
    nextStep();
  }

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

  function updateCentralState() {
    // setFormData((prev) => ({ ...prev, stepFour: getValues() }));
  }

  return (
    <>
      {render
        ? render({
            // isValid,
            handleNext: () => {
              // if (Object.keys(dirtyFields).length) {
              //   // Form is modified
              //   updateCentralState();
              // }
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
          // onSubmit={handleSubmit(onSubmit)}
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

