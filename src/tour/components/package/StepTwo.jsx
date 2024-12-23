import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomEditor,
  CustomInput
} from '../../../shared/hook-form-components';
import { stepTwoSchema } from './packageSchema';
import StepButtons from './StepButtons';

const StepTwo = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
  packageId,
  render,
  isDetailsLoading
}) => {
  const {
    handleSubmit,
    getValues,
    formState: { errors, dirtyFields },
    control
    // setValue,
    // watch
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepTwoSchema),
    defaultValues: formData
  });

  // TODO - re-enable configuration mapping
  // const { fields: configurationDetailInputList } = useFieldArray({
  //   control,
  //   name: 'configurationDetails'
  // });

  // const selectedPropertyConfigurationId = watch('propertyConfiguration');

  // const { data: dataPropertyConfigurationList } = useGetQuery(
  //   'property_configuration_dropdown',
  //   '/propertyConfiguration/dropdown'
  // );

  // const { data: dataSinglePropertyConfiguration } = useGetQuery(
  //   ['single_property_configuration', selectedPropertyConfigurationId],
  //   `/propertyConfiguration/${selectedPropertyConfigurationId}`,
  //   {
  //     enabled: !!selectedPropertyConfigurationId,
  //     onSuccess: (result) => {
  //       const modifiedConfigDetails = result?.configurationDetails?.map(
  //         (eachDetail) => ({
  //           ...eachDetail,
  //           departureDay:
  //             eachDetail?.departureDay === 1 ? 'Everyday' : 'Specific Day',
  //           departAirName: eachDetail?.configurationAirlines?.departAirName,
  //           departFlightNumber:
  //             eachDetail?.configurationAirlines?.departFlightNumber,
  //           departFlightTime:
  //             eachDetail?.configurationAirlines?.departFlightTime,
  //           arrivalAirName: eachDetail?.configurationAirlines?.arrivalAirName,
  //           arrivalFlightNumber:
  //             eachDetail?.configurationAirlines?.arrivalFlightNumber,
  //           arrivalFlightTime:
  //             eachDetail?.configurationAirlines?.arrivalFlightTime
  //         })
  //       );

  //       setValue('configurationDetails', modifiedConfigDetails);
  //     }
  //   }
  // );

  // This post/save is internally an update operation in the backend
  const { mutate: updateStep, isLoading } = usePostMutation(
    '/tourPackages/save/stepTwo',
    {
      onSuccess: () => stepForward()
    }
  );

  const onSubmit = (data) => {
    const payload = {
      packageId,
      // propertyConfigurationId: selectedPropertyConfigurationId,
      ...data
    };

    // if ('propertyConfiguration' in payload) {
    //   delete payload.propertyConfiguration;
    // }
    // if ('configurationDetails' in payload) {
    //   delete payload.configurationDetails;
    // }

    updateStep(payload);
  };

  function updateCentralState() {
    setFormData((prev) => ({ ...prev, stepTwo: getValues() }));
  }

  function stepForward() {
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
                    <p className="text-danger m-0">
                      {errors.inclusion?.message}
                    </p>
                  )}
                </Tab>

                <Tab title="Exclusion" eventKey="exclusion">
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

          {/* <div className="card">
            <AppCardHeader title="Property Configuration" />
            <div className="card-body">
              <div className="row">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="propertyConfiguration"
                    label="Property Configuration"
                    options={dataPropertyConfigurationList}
                  />
                </div>
              </div>

              {configurationDetailInputList?.map((eachDetailInput, index) => (
                <PropertyConfiguration
                  key={eachDetailInput.id}
                  dataConfig={dataSinglePropertyConfiguration}
                  index={index}
                  getValues={getValues}
                  control={control}
                />
              ))}
            </div>
          </div> */}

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

          <StepButtons
            handleStepBackward={stepBackward}
            handleStepForward={stepForward}
            mutationType="update"
            isMutationLoading={isLoading}
          />
        </form>
      )}
    </>
  );
};

export default StepTwo;

