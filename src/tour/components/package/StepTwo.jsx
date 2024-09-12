import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomEditor,
  CustomInput
} from '../../../shared/hook-form-components';
import { configs } from '../../tour-configs/config';
import { stepTwoSchema } from './packageSchema';

const StepTwo = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  runtimeBackup,
  setRuntimeBackup,
  render
}) => {
  const {
    handleSubmit,
    getValues,
    formState: { errors, isValid },
    control
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepTwoSchema),
    defaultValues: runtimeBackup.stepTwo ? runtimeBackup.stepTwo : formData
  });

  const onSubmit = (data) => {
    setFormData((prev) => ({ ...prev, stepTwo: data }));

    setRuntimeBackup((prevState) => ({ ...prevState, stepFour: null }));

    nextStep();
  };

  const handlePrevious = () => {
    setRuntimeBackup((prevState) => ({ ...prevState, stepTwo: getValues() }));
    prevStep();
  };

  return (
    <>
      {render &&
        render({ isValid, triggerSubmit: () => handleSubmit(onSubmit)() })}
      <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <AppCardHeader title="Package Details" />

          <div className="card-body">
            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <FormLabel title="Overview" />
                  <div className="mb-5">
                    <CustomEditor
                      value={formData?.packageOverview ?? ''}
                      control={control}
                      name="packageOverview"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageOverview?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <FormLabel title="Hotel Details" />
                  <div className="">
                    <CustomEditor
                      value={formData?.travelTips ?? ''}
                      control={control}
                      name="travelTips"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.travelTips?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <FormLabel title="Inclusion" />
                  <div className="">
                    <CustomEditor
                      value={formData?.inclusion ?? ''}
                      control={control}
                      name="inclusion"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.inclusion?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <FormLabel title="Exclusion" />
                  <div className="">
                    <CustomEditor
                      value={formData?.exclusion ?? ''}
                      control={control}
                      name="exclusion"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.exclusion?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <FormLabel title="Additional Note" />
                  <div className="">
                    <CustomEditor
                      value={formData?.inclusion ?? ''}
                      control={control}
                      name="additionalNote"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.additionalNote?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3">
                  <CustomInput
                    label="Disclaimer"
                    defaultValue={formData?.disclaimer}
                    placeholder="Enter Disclaimer"
                    control={control}
                    name="disclaimer"
                    isMultiline
                    conditions={{ rows: 2 }}
                  />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group mb-3">
                  <CustomInput
                    label="Tour Highlights"
                    defaultValue={formData?.tourShortDescription}
                    placeholder="Enter Tour Highlights"
                    control={control}
                    name="tourShortDescription"
                    isRequired
                    isMultiline
                    conditions={{ rows: 2 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <AppCardHeader title="More Information" />
          <div className="card-body">
            <div className="row">
              <div className="col-lg-6 mb-4">
                <div className="form-group mb-3">
                  <FormLabel title="Number of Customer (Adult)" required />
                  <div className="row ">
                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Min</span>
                      <CustomInput
                        defaultValue={formData?.adultMin}
                        placeholder="Min"
                        control={control}
                        name="adultMin"
                        isRequired
                        hideLabel
                      />
                    </div>

                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Max</span>
                      <CustomInput
                        defaultValue={formData?.adultMax}
                        placeholder="Max"
                        control={control}
                        name="adultMax"
                        isRequired
                        hideLabel
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6 mb-4">
                <div className="form-group mb-3">
                  <FormLabel title="Number of Customer (Child)" required />
                  <div className="row">
                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Min</span>
                      <CustomInput
                        defaultValue={formData?.childMin}
                        placeholder="Min"
                        control={control}
                        name="childMin"
                        isRequired
                        hideLabel
                      />
                    </div>

                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Max</span>

                      <CustomInput
                        defaultValue={formData?.childMax}
                        placeholder="Max"
                        control={control}
                        name="childMax"
                        isRequired
                        hideLabel
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group ">
                  <FormLabel title="Number of Customer (Infant)" required />
                  <div className="row">
                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Min</span>

                      <CustomInput
                        defaultValue={formData?.infantMin}
                        placeholder="Min"
                        control={control}
                        name="infantMin"
                        isRequired
                        hideLabel
                      />
                    </div>

                    <div className="col-lg-6 d-flex justify-content-center align-items-center gap-2">
                      <span>Max</span>

                      <CustomInput
                        defaultValue={formData?.infantMax}
                        placeholder="Max"
                        control={control}
                        name="infantMax"
                        isRequired
                        hideLabel
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group mb-3">
                  <FormLabel title="Suitable Customer Number" />
                  <div className="row">
                    <div className="col-lg-12">
                      <CustomInput
                        defaultValue={formData?.noOfPeopleForDisplay}
                        placeholder="Suitable Customer Number"
                        control={control}
                        name="noOfPeopleForDisplay"
                        hideLabel
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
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

export default StepTwo;

