import React, { Fragment, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import useTourPackage from '../../hooks/useTourPackage';
import ItineraryItem from './ItineraryItem';
import { stepThreeSchema } from './packageSchema';

const StepThree = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  getFormStateValue,
  runtimeBackup,
  setRuntimeBackup,
  packageId,
  handleFormSubmission,
  render
}) => {
  const { isLoading, updateStateAndSubmit } = useTourPackage({
    packageId,
    handleFormSubmission
  });

  const [isUpdateCall, setIsUpdateCall] = useState(false);

  const [isItineraryShown, setIsItineraryShown] = useState(
    formData?.isItineraryShown || !!runtimeBackup.stepThree
  );

  const { data: itineraryElements } = useGetQuery(
    ['itineraryElement'],
    '/tourPackages/itineraryElement'
  );

  const totalDays = useMemo(
    () => getFormStateValue({ step: 'stepOne', key: 'noOfDays' }),
    []
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid, dirtyFields },
    control,
    reset,
    trigger,
    getValues
  } = useHookForm({
    schema: isItineraryShown ? stepThreeSchema : yup.object(),
    defaultValues: runtimeBackup.stepThree ? runtimeBackup.stepThree : formData
  });

  const checkboxHandler = () => {
    setIsItineraryShown(!isItineraryShown);
    reset();
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'itineraries'
  });

  const onSubmit = async (data) => {
    setFormData((prev) => {
      const updatedData = {
        ...prev,
        stepThree: { ...data, isItineraryShown }
      };

      if (isUpdateCall) {
        updateStateAndSubmit({ data: updatedData });
      }

      return updatedData;
    });

    setRuntimeBackup((prevState) => ({ ...prevState, stepThree: null }));

    if (!isUpdateCall) {
      nextStep();
    }
  };

  function updateCentralState() {
    setFormData((prev) => ({ ...prev, stepThree: getValues() }));
  }

  const handlePrevious = async (step) => {
    const isValid = await trigger();

    if (!isValid) {
      toast.warn('Please fix error to move to previous step');
      return;
    }

    if (isItineraryShown) {
      setRuntimeBackup((prevState) => ({
        ...prevState,
        stepThree: getValues()
      }));
    }
    prevStep(step);
  };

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
            },
            handlePrevious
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
              {fields.length > 0 &&
                fields.map((item, index) => (
                  <Fragment key={item.id}>
                    <ItineraryItem
                      key={item.id}
                      control={control}
                      register={register}
                      setValue={setValue}
                      totalDays={totalDays}
                      watch={watch}
                      itineraryElements={itineraryElements}
                      fieldsLength={fields?.length}
                      index={index}
                      remove={remove}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {
                          errors.itineraries?.[index]?.itineraryContents
                            ?.message
                        }
                      </p>
                    )}
                  </Fragment>
                ))}

              <div className="d-flex justify-content-end">
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => append({ itineraryContents: [{}] })}>
                  Add Itinerary
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="d-flex gap-3 float-end">
          <Button
            type="button"
            variant="outline-secondary"
            onClick={handlePrevious}
            className="d-flex justify-content-between align-items-center gap-3 px-4">
            <i className="fa-solid fa-angle-left"></i>
            Previous
          </Button>
          {!!packageId && (
            <Button
              type="submit"
              variant="primary"
              className="px-5"
              disabled={isLoading}
              onClick={() => setIsUpdateCall(true)}>
              Update
            </Button>
          )}
          <Button
            type="submit"
            variant="outline-secondary"
            className="d-flex justify-content-between align-items-center gap-3 px-4">
            Continue
            <i className="fa-solid fa-angle-right"></i>
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepThree;

