import moment from 'moment';
import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import ItineraryItem from './ItineraryItem';
import { stepThreeSchema } from './packageSchema';

const StepThree = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  getFormStateValue,
  packageId,
  render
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
      onSuccess: () => {
        updateCentralState();
        nextStep();
      }
    }
  );

  const {
    handleSubmit,
    formState: { isValid, dirtyFields },
    control,
    reset,
    getValues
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
          startTime: moment(rest.startTime, 'HH:mm').format('h:mm A'),
          endTime: moment(rest.endTime, 'HH:mm').format('h:mm A'),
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

  return (
    <>
      {render
        ? render({
            isValid,
            handleNext: () => {
              if (Object.keys(dirtyFields).length) {
                // Form is modified
                updateCentralState();
              }
            }
          })
        : null}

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
                  // <Fragment key={item.id}>
                  //   <ItineraryItem
                  //     key={item.id}
                  //     control={control}
                  //     totalDays={totalDays}
                  //     itineraryElements={itineraryElements}
                  //     index={index}
                  //     remove={remove}
                  //     // register={register}
                  //     // setValue={setValue}
                  //     // watch={watch}
                  //     // fieldsLength={fields?.length}
                  //   />
                  //   {errors && (
                  //     <p className="text-danger m-0">
                  //       {
                  //         errors.itineraries?.[index]?.itineraryContents
                  //           ?.message
                  //       }
                  //     </p>
                  //   )}
                  // </Fragment>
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

        <div className="d-flex gap-3 float-end">
          <Button
            type="button"
            onClick={() => {
              updateCentralState();
              prevStep();
            }}
            variant="outline-secondary"
            className="d-flex justify-content-between align-items-center gap-3 px-4">
            <i className="fa-solid fa-angle-left" /> Previous
          </Button>

          <Button
            type="submit"
            variant="primary"
            className="px-5"
            disabled={isLoading}>
            Update
          </Button>

          <Button
            type="button"
            onClick={() => {
              updateCentralState();
              nextStep();
            }}
            variant="outline-secondary"
            className="d-flex justify-content-between align-items-center gap-3 px-4">
            Continue <i className="fa-solid fa-angle-right" />
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepThree;

