import moment from 'moment';
import React, { useState } from 'react';
import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import { adaptItineraryResponseToInput } from './CreateOrEditPackage';
import ItineraryItem from './ItineraryItem';
import { stepThreeSchema } from './packageSchema';
import StepButtons from './StepButtons';

const StepThree = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  getFormStateValue,
  packageId,
  render,
  isDetailsLoading
}) => {
  const [isItineraryShown, setIsItineraryShown] = useState(
    formData?.isItineraryShown
  );

  const { data: itineraryElements } = useGetQuery(
    ['itineraryElement'],
    '/tourPackages/itineraryElement'
  );

  // This post/save is internally an update operation in the backend
  const { mutate: updateStep, isLoading } = usePostMutation(
    '/tourPackages/save/stepThree',
    {
      onSuccess: (res) => {
        stepForward(res?.data?.data);
      }
    }
  );

  const {
    handleSubmit,
    formState: { dirtyFields },
    control,
    reset,
    getValues,
    setValue
  } = useHookForm({
    schema: isItineraryShown ? stepThreeSchema : yup.object(),
    defaultValues: formData
  });

  const checkboxHandler = () => {
    setIsItineraryShown((prev) => !prev);
    reset();
  };

  const {
    fields: itineraryInputArray,
    append,
    remove
  } = useFieldArray({
    control,
    name: 'itineraries'
  });

  const onSubmit = (data) => {
    const payload = {
      packageId,
      itineraryRequests: data.itineraries?.map((eachItinerary) => {
        const { itineraryElements, ...rest } = eachItinerary;
        return {
          ...rest,
          itineraryId: rest?.itineraryId ? rest.itineraryId : null,
          startTime: rest?.startTime
            ? moment(rest.startTime, 'HH:mm').format('h:mm A')
            : null,
          endTime: rest?.startTime
            ? moment(rest.endTime, 'HH:mm').format('h:mm A')
            : null,
          itineraryElementIds: itineraryElements?.map(
            (eachElement) => eachElement?.value
          )
        };
      })
    };

    updateStep(payload);
  };

  function updateCentralState() {
    setFormData((prev) => ({ ...prev, stepThree: getValues() }));
  }

  function stepForward(data) {
    const { tourPackageItinerary } = data ?? {};
    setValue(
      'itineraries',
      adaptItineraryResponseToInput(tourPackageItinerary)
    );

    updateCentralState();
    nextStep();
  }

  function stepBackward() {
    updateCentralState();
    prevStep();
  }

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
        <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
          <div className="card">
            <AppCardHeader
              className={!isItineraryShown ? 'border-bottom-0' : ''}
              title="Itinerary">
              <div className="form-check form-switch">
                <input
                  style={{ marginLeft: '-20px' }}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  checked={isItineraryShown}
                  onChange={checkboxHandler}
                />
              </div>
            </AppCardHeader>

            {isItineraryShown ? (
              <div className="card-body">
                {Array.isArray(itineraryInputArray) &&
                  itineraryInputArray.map((item, index) => (
                    <ItineraryItem
                      key={item.id}
                      control={control}
                      totalDays={() =>
                        getFormStateValue({
                          step: 'stepOne',
                          key: 'noOfDays'
                        })
                      }
                      itineraryElements={itineraryElements}
                      itemData={item}
                      index={index}
                      remove={remove}
                    />
                  ))}

                <div className="d-flex justify-content-end">
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => append({}, { shouldFocus: false })}>
                    Add Itinerary
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <StepButtons
            handleStepBackward={stepBackward}
            handleStepForward={stepForward}
            mutationType="update"
            isMutationLoading={
              isLoading || !isItineraryShown || !itineraryInputArray.length
            }
          />
        </form>
      )}
    </>
  );
};

export default StepThree;

