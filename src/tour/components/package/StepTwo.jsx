import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { usePostMutation } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomCheck,
  CustomDatePicker,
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
  // const dataConfig = {
  //   id: 16,
  //   code: 'PC1512202468866',
  //   isActive: true,
  //   configurationDetails: [
  //     {
  //       id: 38,
  //       validFrom: '2024-12-15',
  //       validTo: '2024-12-17',
  //       propertyCategory: 'sdfds',
  //       departureDay: 0,
  //       vatTaxInclude: true,
  //       withFlight: false,
  //       configurationAirlines: null,
  //       configurationDetailsRates: [],
  //       configurationChildWiseRates: {
  //         id: 36,
  //         infant: 25,
  //         threeToSix: 0,
  //         sevenToTwelve: 0
  //       },
  //       propertyNames: ['dsfdf']
  //     }
  //   ]
  // };

  const dataConfig = {
    id: 6,
    code: 'PC0312202412441',
    isActive: true,
    configurationDetails: [
      {
        id: 3,
        validFrom: '2024-12-03',
        validTo: '2024-12-30',
        propertyCategory: 'cat',
        departureDay: 1,
        vatTaxInclude: true,
        withFlight: true,
        configurationAirlines: {
          id: 3,
          departAirName:
            'usb                                                                                                                                                                                                                                                            ',
          departFlightNumber:
            'as23                                                                                                                                                                                                                                                           ',
          departFlightTime: '08:20',
          arrivalAirName:
            'astr                                                                                                                                                                                                                                                           ',
          arrivalFlightNumber:
            'awe32                                                                                                                                                                                                                                                          ',
          arrivalFlightTime: '15:38'
        },
        configurationDetailsRates: [
          {
            id: 1,
            rateTypeId: 1,
            rateTypeName: 'ASA',
            rate: 500
          },
          {
            id: 2,
            rateTypeId: 1,
            rateTypeName: 'BSV',
            rate: 2500
          }
        ],
        configurationChildWiseRates: {
          id: 1,
          infant: 2000,
          threeToSix: 3000,
          sevenToTwelve: 5000
        },
        propertyNames: ['p1', 'pg1']
      }
    ]
  };

  const {
    handleSubmit,
    getValues,
    formState: { errors, isValid, dirtyFields },
    control,
    setValue,
    watch
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepTwoSchema),
    defaultValues: formData
  });

  const { fields: configurationDetailInputList } = useFieldArray({
    control,
    name: 'configurationDetails'
  });

  console.log(watch());

  // This post/save is internally an update operation in the backend
  const { mutate: updateStep, isLoading } = usePostMutation(
    '/tourPackages/save/stepTwo',
    {
      onSuccess: () => stepForward()
    }
  );

  const onSubmit = (data) => {
    const payload = { packageId, ...data };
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

  useEffect(() => {
    const modifiedConfigDetails = dataConfig?.configurationDetails?.map(
      (eachDetail) => ({
        ...eachDetail,
        departureDay:
          eachDetail?.departureDay === 1 ? 'Everyday' : 'Specific Day',
        departAirName: eachDetail?.configurationAirlines?.departAirName,
        departFlightNumber:
          eachDetail?.configurationAirlines?.departFlightNumber,
        departFlightTime: eachDetail?.configurationAirlines?.departFlightTime,
        arrivalAirName: eachDetail?.configurationAirlines?.arrivalAirName,
        arrivalFlightNumber:
          eachDetail?.configurationAirlines?.arrivalFlightNumber,
        arrivalFlightTime: eachDetail?.configurationAirlines?.arrivalFlightTime
      })
    );

    setValue('configurationDetails', modifiedConfigDetails);
  }, []);

  return (
    <>
      {render
        ? render({
            // isValid,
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

          <div className="card">
            <AppCardHeader title="Property Configuration" />
            <div className="card-body">
              <div className="row mb-4">
                <div className="col-lg-6">Dropdown</div>
              </div>

              {configurationDetailInputList?.map((eachDetailInput, index) => (
                <div key={eachDetailInput?.id}>
                  {/* Basics */}
                  <div className="row mb-4 gy-3 gx-4">
                    <div className="col-lg-6">
                      <CustomDatePicker
                        name={`configurationDetails.${index}.validFrom`}
                        label="Valid From"
                        control={control}
                        dateOnly
                        disabled
                      />
                    </div>

                    <div className="col-lg-6">
                      <CustomDatePicker
                        name={`configurationDetails.${index}.validTo`}
                        label="Valid To"
                        control={control}
                        dateOnly
                        disabled
                      />
                    </div>

                    <div className="col-lg-6">
                      <CustomInput
                        name={`configurationDetails.${index}.propertyCategory`}
                        label="Property Category"
                        control={control}
                        conditions={{ disabled: true }}
                      />
                    </div>

                    <div className="col-lg-6">
                      <CustomInput
                        name={`configurationDetails.${index}.departureDay`}
                        label="Departure Day"
                        control={control}
                        conditions={{ disabled: true }}
                      />
                    </div>

                    <div className="col-lg-6">
                      <CustomCheck
                        name={`configurationDetails.${index}.vatTaxInclude`}
                        label="Vat Tax Include"
                        type="switch"
                        control={control}
                        isSwitchSingleItem
                        inlineLabel
                        disabled
                        options={[
                          { label: '', value: true },
                          { label: '', value: false }
                        ]}
                      />
                    </div>

                    <div className="col-lg-6">
                      <CustomCheck
                        name={`configurationDetails.${index}.withFlight`}
                        label="With Flight"
                        type="switch"
                        control={control}
                        isSwitchSingleItem
                        inlineLabel
                        disabled
                        options={[
                          { label: '', value: true },
                          { label: '', value: false }
                        ]}
                      />
                    </div>
                  </div>

                  {/* Airline Configuration */}
                  {getValues(`configurationDetails.${index}.withFlight`) && (
                    <div className="mt-3 mb-5">
                      <h4>Airlines Configuration</h4>

                      <div className="row mt-3 gy-3 gx-4">
                        <div className="col-lg-6">
                          <CustomInput
                            name={`configurationDetails.${index}.departAirName`}
                            label="Departure Airline Name"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            name={`configurationDetails.${index}.arrivalAirName`}
                            label="Arrival Airline Name"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            name={`configurationDetails.${index}.departFlightNumber`}
                            label="Departure Flight Number"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            name={`configurationDetails.${index}.arrivalFlightNumber`}
                            label="Arrival Flight Number"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            type="time"
                            name={`configurationDetails.${index}.departFlightTime`}
                            label="Departure Flight Time"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomInput
                            type="time"
                            name={`configurationDetails.${index}.arrivalFlightTime`}
                            label="Arrival Flight Time"
                            control={control}
                            conditions={{ disabled: true }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Property Names */}
                  {/* <div className="mb-4">
                    <h4>Properties</h4>
                    <div className="ms-4 d-flex gap-2">
                      {dataConfig?.configurationDetails?.[
                        index
                      ]?.propertyNames?.map((eachName, index, mainArr) => (
                        <span key={eachName}>
                          {eachName} {index !== mainArr?.length - 1 ? ',' : ''}
                        </span>
                      ))}
                    </div>
                  </div> */}

                  {/* Rate Configuration */}
                  <div className="row">
                    <div className="col-lg-4">
                      <h4>Properties</h4>

                      <div className="row text-secondary fs-5">
                        {dataConfig?.configurationDetails?.[
                          index
                        ]?.propertyNames?.map((eachName) => (
                          <div
                            key={eachName}
                            className="d-flex gap-2 mt-2 ms-4"
                            style={{ fontWeight: '600' }}>
                            {eachName}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-lg-4">
                      <h4>Deatils Rate Configuration</h4>

                      <div className="row text-secondary fs-5">
                        {dataConfig?.configurationDetails?.[
                          index
                        ]?.configurationDetailsRates?.map((eachRate) => (
                          <div
                            key={eachRate?.id}
                            className="d-flex gap-2 mt-2 ms-4">
                            <span style={{ fontWeight: '600' }}>
                              {eachRate?.rateTypeName}
                            </span>
                            <span>{eachRate?.rate}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-lg-4">
                      <h4>Child-wise Rate Configuration</h4>

                      <div className="row fs-5 text-secondary">
                        <div className="d-flex gap-2 mt-2 ms-4">
                          <span style={{ fontWeight: '600' }}>Infant</span>
                          <span>
                            {
                              dataConfig?.configurationDetails?.[index]
                                ?.configurationChildWiseRates?.infant
                            }
                          </span>
                        </div>

                        <div className="d-flex gap-2 mt-2 ms-4">
                          <span style={{ fontWeight: '600' }}>
                            Three to Six
                          </span>
                          <span>
                            {
                              dataConfig?.configurationDetails?.[index]
                                ?.configurationChildWiseRates?.threeToSix
                            }
                          </span>
                        </div>

                        <div className="d-flex gap-2 mt-2 ms-4">
                          <span style={{ fontWeight: '600' }}>
                            Seven to Twelve
                          </span>
                          <span>
                            {
                              dataConfig?.configurationDetails?.[index]
                                ?.configurationChildWiseRates?.sevenToTwelve
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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

          <StepButtons
            handleStepBackward={stepBackward}
            handleStepForward={stepForward}
            mutationType="update"
            isMutationLoading={isLoading}
          />

          {/* <div className="d-flex gap-3 float-end">
            <Button
              type="button"
              onClick={() => stepBackward()}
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
              onClick={() => stepForward()}
              variant="outline-secondary"
              className="d-flex justify-content-between align-items-center gap-3 px-4">
              Continue <i className="fa-solid fa-angle-right" />
            </Button>
          </div> */}
        </form>
      )}
    </>
  );
};

export default StepTwo;

