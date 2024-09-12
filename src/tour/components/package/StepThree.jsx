import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useFormState } from 'react-hook-form';
import * as yup from 'yup';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  MAX_IMAGE_SIZE,
  isValidFileType
} from '../../../shared/utils/validation';
import { configs } from '../../tour-configs/config';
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
  render
}) => {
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
    formState: { errors, isValid },
    control,
    reset,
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

  const onSubmit = (data) => {
    setFormData((prev) => ({
      ...prev,
      stepThree: { ...data, isItineraryShown }
    }));
    setRuntimeBackup((prevState) => ({ ...prevState, stepThree: null }));

    nextStep();
  };

  const handlePrevious = () => {
    if (isItineraryShown) {
      setRuntimeBackup((prevState) => ({
        ...prevState,
        stepThree: getValues()
      }));
    }
    prevStep();
  };

  return (
    <>
      {render &&
        render({ isValid, triggerSubmit: () => handleSubmit(onSubmit)() })}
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
            variant="outline-secondary"
            onClick={handlePrevious}
            className="px-5">
            Previous
          </Button>

          <Button variant="secondary" type="submit" className="px-5">
            Continue
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepThree;

