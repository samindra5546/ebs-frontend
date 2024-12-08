import React from 'react';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import StepButtons from './StepButtons';

const StepFive = ({
  prevStep,
  nextStep,
  formData,
  setFormData,
  packageId,
  render,
  isDetailsLoading
}) => {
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
            <div className="card-body"></div>
          </div>

          <div className="card">
            <AppCardHeader title="Itinerary Contents" />
            <div className="card-body"></div>
          </div>

          <div className="card">
            <AppCardHeader title="Itinerary Images" />
            <div className="card-body"></div>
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

