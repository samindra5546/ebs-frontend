import React, { Fragment, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardTitle } from '../../../shared/components/card/CardTitle';
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  MAX_IMAGE_SIZE,
  isValidFileType
} from '../../../shared/utils/validation';
import { configs } from '../../tour-configs/config';
import ItineraryItem from './ItineraryItem';

const StepThree = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  getFormStateValue,
  loadingContent,
  runtimeBackup,
  setRuntimeBackup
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

  const itinerarySchema = yup.object().shape({
    itineraries: yup.array().of(
      yup.object().shape({
        itineraryDay: yup.number().required('Select Day required'),
        itineraryTitle: yup
          .string()
          .max(
            configs.MAX_INPUT_TEXT,
            `Maximum character should be ${configs.MAX_INPUT_TEXT}`
          )
          .required('Itinerary Title required'),
        itineraryElementId: yup
          .number()
          .typeError('Element required')
          .required('Element required'),
        startTime: yup.string().required('Start Time required'),
        endTime: yup.string().optional().nullable(),
        description: yup
          .string()
          .max(250, 'Itinerary description must be at most 250 characters')
          .optional()
          .nullable(),
        itineraryContents: yup
          .array()
          .of(
            yup.object().shape({
              file: yup
                .mixed()
                .test('is-valid-type', 'Not valid image type', (value) => {
                  if (typeof value === 'string') return true;
                  return isValidFileType(
                    value && value.name.toLowerCase(),
                    'image'
                  );
                })
                .test(
                  'is-valid-size',
                  `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
                  (value) => {
                    if (typeof value === 'string') return true;
                    return value && value.size <= MAX_IMAGE_SIZE;
                  }
                )
                .test(
                  'imageDimensions',
                  'Image dimensions must be at least 240x88 px',
                  async (file) => {
                    if (!file) return true; // If no file is provided, don't perform the validation.
                    if (typeof file === 'string') return true;
                    const img = new Image();
                    img.src = URL.createObjectURL(file);
                    return new Promise((resolve) => {
                      img.onload = () => {
                        if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

                        // Define your criteria for width and height here.
                        const minWidth = 240;
                        const minHeight = 88;

                        resolve(
                          img.width >= minWidth && img.height >= minHeight
                        );
                      };
                    });
                  }
                )
                .required('Image required'),
              position: yup
                .number()
                .required('Image Position required')
                .transform((val, org) => (org == '' ? undefined : val)),
              isActive: yup.boolean().optional()
            })
          )
          .test(
            'unique-cover-position',
            '* only one item can have the "COVER" position, and at least one item must have the "COVER" position',
            (value) => {
              const coverCount = value.filter(
                (item) => item.position == 2
              ).length;
              return coverCount === 1;
            }
          )
      })
    )
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    control,
    reset,
    getValues
  } = useHookForm({
    schema: isItineraryShown ? itinerarySchema : yup.object(),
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
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <AppCardTitle text="Itinerary" />
              </div>
              <div>
                <div className=" form-check form-switch">
                  <input
                    style={{ marginLeft: '-20px' }}
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={isItineraryShown}
                    onChange={checkboxHandler}
                  />
                </div>
              </div>
            </div>

            {isItineraryShown ? (
              <div>
                <hr />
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
                        isLoadingContent={loadingContent.stepThree}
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
        </div>

        <div className="d-flex gap-3 float-end">
          <Button
            variant="outline-secondary"
            onClick={handlePrevious}
            className="px-5">
            Previous
          </Button>

          <Button
            variant="secondary"
            type="submit"
            className="px-5"
            disabled={loadingContent?.stepThree}>
            Continue
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepThree;

