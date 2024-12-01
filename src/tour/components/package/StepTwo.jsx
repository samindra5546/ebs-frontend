import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomEditor,
  CustomInput
} from '../../../shared/hook-form-components';
import useTourPackage from '../../hooks/useTourPackage';
import { stepTwoSchema } from './packageSchema';

const StepTwo = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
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
  const {
    handleSubmit,
    getValues,
    formState: { errors, isValid, dirtyFields },
    trigger,
    control
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepTwoSchema),
    defaultValues: runtimeBackup.stepTwo ? runtimeBackup.stepTwo : formData
  });

  const onSubmit = async (data) => {
    setFormData((prev) => {
      const updatedData = { ...prev, stepTwo: data };

      if (isUpdateCall) {
        updateStateAndSubmit({ data: updatedData });
      }

      return updatedData;
    });

    setRuntimeBackup((prevState) => ({ ...prevState, stepTwo: null }));

    if (!isUpdateCall) {
      nextStep();
    }
  };

  const handlePrevious = async (step) => {
    const isValid = await trigger();

    if (!isValid) {
      toast.warn('Please fix error to move to previous step');
      return;
    }

    setRuntimeBackup((prevState) => ({ ...prevState, stepTwo: getValues() }));
    prevStep(step);
  };

  return (
    <>
      {render
        ? render({
            isValid,
            // triggerSubmit: () => handleSubmit(onSubmit)(),
            triggerSubmit: () => {
              // handleSubmit(onSubmit)()
              if (Object.keys(dirtyFields).length === 0) {
                // Form is not modified
                console.log('Form is clean. Ready to move.');
              } else {
                // Form is modified
                console.log('Form is dirty. Can not move.');
              }
            },
            triggerPrevious: handlePrevious
          })
        : null}

      <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <AppCardHeader title="Package Details" />

          <div className="card-body">
            <Tabs defaultActiveKey="overview" className="custom-tab border-0">
              <Tab title="Overview" eventKey="overview">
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
              </Tab>

              <Tab title="Hotel Details" eventKey="hotel_details">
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
              </Tab>

              <Tab title="Inclusion" eventKey="inclusion">
                <CustomEditor
                  value={formData?.inclusion ?? ''}
                  control={control}
                  name="inclusion"
                />
                {errors && (
                  <p className="text-danger m-0">{errors.inclusion?.message}</p>
                )}
              </Tab>

              <Tab title="Exclusion" eventKey="exclusion">
                <CustomEditor
                  value={formData?.exclusion ?? ''}
                  control={control}
                  name="exclusion"
                />
                {errors && (
                  <p className="text-danger m-0">{errors.exclusion?.message}</p>
                )}
              </Tab>

              <Tab title="Additional Note" eventKey="additional_note">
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
              </Tab>
            </Tabs>
          </div>

          <div className="card-body pt-0">
            {/* <div className="row">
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
            </div> */}

            {/* <div className="row">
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
            </div> */}

            {/* <div className="row">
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
            </div> */}

            {/* <div className="row">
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
            </div> */}

            {/* <div className="row">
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
            </div> */}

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

export default StepTwo;

