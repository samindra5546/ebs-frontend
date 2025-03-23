import moment from 'moment';
import React, { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomConfirmationCheck,
  CustomDatePicker,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components/index';
import useHookForm from '../../../shared/hooks/useHookForm';
import { stepOneSchema } from './packageSchema';
import StepButtons from './StepButtons';

const StepOne = ({
  nextStep,
  formData,
  setFormData,
  categories,
  tags,
  days,
  packageId,
  setPackageId,
  render,
  isDetailsLoading
}) => {
  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors, dirtyFields },
    trigger,
    getValues
  } = useHookForm({
    schema: stepOneSchema,
    defaultValues: formData
  });

  const {
    fields: videoLinkInputList,
    append,
    remove
  } = useFieldArray({
    control,
    name: 'videoLinks'
  });

  const isHajjUmrahPackage = watch('isHajjUmrahPackage');
  const packageMode = watch('packageMode');

  const { data: dataTourDirectionList } = useGetQuery(
    ['tour_direction_list'],
    `/tourPackages/tourDirections`
  );

  const { data: dataSuitableForList } = useGetQuery(
    ['suitable_for_list'],
    `/tourAudiences`,
    // This will make Tour Audience multiple -> Need Backend Implementation first
    {
      select: (res) =>
        res?.map((item) => ({
          ...item,
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const { data: dataTravelModeList } = useGetQuery(
    ['travel_mode_list'],
    `/tourPackages/travelModes`
  );

  const { data: dataPackageModeList } = useGetQuery(
    ['package_mode_list'],
    `/tourPackages/packageModes`,
    {
      select: (res) =>
        res?.map((i) => ({
          label: i?.displayName,
          value: i?.name,
          hajjUmrah: i?.hajjUmrah
        }))
    }
  );

  const { data: dataSalesChannelList } = useGetQuery(
    'sales_channel_list',
    `/tourPackages/salesChannels`,
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.value, value: item?.intValue }))
    }
  );

  const { data: dataLocationList } = useGetQuery(
    'location_list',
    `/locations/locationDropdown`
  );

  function updateCentralState() {
    setFormData((prev) => ({ ...prev, stepOne: getValues() }));
  }

  function stepForward() {
    updateCentralState();
    nextStep();
  }

  const { mutate: saveStep, isLoading: isSaveLoading } = usePostMutation(
    '/tourPackages/save/stepOne',
    {
      onSuccess: ({ data: saveResponse }) => {
        setPackageId(saveResponse?.data?.packageId);
        setValue('packageCode', saveResponse?.data?.packageCode);
        stepForward();
      }
    }
  );

  const { mutate: updateStep, isLoading: isUpdateLoading } = usePutMutation(
    '/tourPackages/update/stepOne',
    {
      onSuccess: ({ data: updateResponse }) => {
        setValue('packageCode', updateResponse?.data?.packageCode);
        stepForward();
      }
    }
  );

  const onSubmit = (data) => {
    const {
      status,
      isHajjUmrahPackage,
      packageBookingMethod,
      activityDuration,
      noOfNights,
      tourAudiences,
      videoLinks,
      packageCode,
      packageName,
      locationId,
      tourDirection,
      countryName,
      cityName,
      packageCategory,
      packageTag,
      travelMode,
      packageMode,
      packageStartDate,
      packageEndDate,
      selectionOfDays,
      salesChannel,
      noOfDays
    } = data ?? {};

    const payload = {
      ...(isUpdateMode ? { id: packageId } : {}),
      packageName: packageName?.trim(),
      locationId: Number(locationId),
      tourDirection,
      packageTagIds: packageTag?.map((eachTag) => eachTag?.value),
      packageCategoryIds: packageCategory?.map(
        (eachCategory) => eachCategory?.value
      ),
      travelMode,
      tourAudiences: Array.isArray(tourAudiences)
        ? JSON.stringify(
            tourAudiences?.map((item) => ({
              id: item.id,
              name: item.name
            }))
          )
        : null,
      packageMode,
      activityDuration,
      noOfNights: Number(noOfNights),
      noOfDays,
      packageStartDate:
        packageStartDate && moment(packageStartDate).format('YYYY-MM-DD'),
      packageEndDate:
        packageEndDate && moment(packageEndDate).format('YYYY-MM-DD'),
      tourDay: selectionOfDays?.map((i) => i?.label),
      videoLinks: Array.isArray(videoLinks)
        ? videoLinks
            ?.filter((eachLink) => eachLink?.linkUrl)
            ?.map((eachLink) => eachLink?.linkUrl)
        : [],
      salesChannel: Number(salesChannel),
      packageBookingMethod: Number(packageBookingMethod),
      isHajjUmrahPackage
    };

    if (isUpdateMode) {
      updateStep(payload);
    } else {
      saveStep(payload);
    }
  };

  const handleIsHajjUmrahToggle = (e, handler) => {
    setValue('packageCategory', []);
    setValue('packageTag', []);
    setValue(
      'packageMode',
      (isHajjUmrahPackage
        ? (dataPackageModeList?.filter(
            (item) => item?.hajjUmrah === isHajjUmrahPackage
          ) ?? [])
        : dataPackageModeList)[0]?.value
    );
    setValue('noOfNights', '');
    setValue('noOfDays', '');
    setValue('activityDuration', 0);

    handler(e);
  };

  const handleLocationChange = (event, handler) => {
    if (!event) return;

    const locationId = event?.target?.value;
    const locationObj = dataLocationList.find(
      (l) => l.id === parseInt(locationId)
    );

    if (locationObj) {
      setValue('countryName', locationObj?.countryName);
      setValue('cityName', locationObj?.cityName);
    }

    handler(event);
  };

  const handlePackageModeChange = (event, handler) => {
    const value = event.target.value;

    setValue('noOfNights', '');
    setValue('noOfDays', '');
    setValue('activityDuration', 0);
    handler(value);
  };
  const handleDayChange = (v, handler) => {
    if (v.find((item) => item.value === 'ALL')) {
      handler(days);
    } else {
      handler(v);
    }
  };
  const handleOptionDisabled = (v, selected) => {
    return v.value === 'ALL' && selected?.length > 0;
  };

  return (
    <div>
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
            <AppCardHeader
              className="align-items-center"
              title="Package Details">
              <div className="form-group">
                <CustomConfirmationCheck
                  control={control}
                  name="isHajjUmrahPackage"
                  label="Hajj/Umrah"
                  type="switch"
                  position="8/4"
                  inlineLabel
                  isSwitchSingleItem
                  disabled={!!packageId}
                  callback={({ value, handler }) => {
                    handleIsHajjUmrahToggle(!value, handler);
                  }}
                  options={[
                    { value: true, label: '' },
                    { value: false, label: '' }
                  ]}
                  fieldName="Hajj/Umrah"
                />
              </div>
            </AppCardHeader>

            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomInput
                    label="Holiday Code"
                    defaultValue={formData.packageCode}
                    placeholder="Auto generated code"
                    name="packageCode"
                    control={control}
                    conditions={{
                      disabled: true
                    }}
                  />
                </div>

                <div className="col-lg-6">
                  <CustomInput
                    label="Package Name"
                    defaultValue={formData.packageName}
                    placeholder="Enter package name"
                    name="packageName"
                    control={control}
                    isRequired
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.locationId}
                    name="locationId"
                    label="Location/Holiday For"
                    options={dataLocationList}
                    handleChange={handleLocationChange}
                    isRequired
                  />
                </div>

                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.tourDirection}
                    name="tourDirection"
                    label="Holiday Direction"
                    options={
                      dataTourDirectionList?.length
                        ? dataTourDirectionList.map((i) => ({
                            value: i.name,
                            label: i.value
                          }))
                        : []
                    }
                    isRequired
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomInput
                    label="Country"
                    defaultValue={formData.countryName}
                    placeholder="Select Location"
                    name="countryName"
                    control={control}
                    conditions={{ disabled: true }}
                  />
                </div>

                <div className="col-lg-6">
                  <CustomInput
                    label="City"
                    defaultValue={formData.cityName}
                    placeholder="Select Location"
                    name="cityName"
                    control={control}
                    conditions={{ disabled: true }}
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.packageCategory}
                    name="packageCategory"
                    label="Package Category"
                    options={categories?.filter((i) => {
                      if (packageId) {
                        return i.hajjUmrah === isHajjUmrahPackage;
                      } else {
                        return i.hajjUmrah === isHajjUmrahPackage && i.active;
                      }
                    })}
                    isRequired
                    isMultiSelect
                  />
                </div>

                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.packageTag}
                    name="packageTag"
                    label="Package Tag"
                    options={tags?.filter((i) => {
                      if (packageId) {
                        return i.hajjUmrah === isHajjUmrahPackage;
                      } else {
                        return i.hajjUmrah === isHajjUmrahPackage && i.active;
                      }
                    })}
                    isRequired
                    isMultiSelect
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="tourAudiences"
                    label="Suitable For"
                    options={dataSuitableForList}
                    isMultiSelect
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.travelMode}
                    name="travelMode"
                    label="Travel Mode"
                    options={dataTravelModeList?.map((i) => ({
                      value: i?.name,
                      label: i?.value
                    }))}
                    isRequired
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <AppCardHeader title="Validity Period" />
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.packageMode}
                    name="packageMode"
                    label="Package Mode"
                    options={
                      isHajjUmrahPackage
                        ? dataPackageModeList?.filter(
                            (item) => item?.hajjUmrah === isHajjUmrahPackage
                          )
                        : dataPackageModeList
                    }
                    handleChange={handlePackageModeChange}
                    isRequired
                  />
                </div>

                {packageMode === 'NIGHT_STAY' ? (
                  <div className="col-lg-6">
                    <div className="row align-items-center">
                      <div className="col-lg-4">
                        <FormLabel title="No. of Nights" required />
                      </div>
                      <div className="col-lg-8">
                        <div className="row align-items-center">
                          <div className="col-lg-4">
                            <input
                              type="number"
                              min={0}
                              className="form-control"
                              defaultValue={formData.noOfNights}
                              {...register('noOfNights', {
                                onChange: (e) => {
                                  if (parseInt(e?.target?.value) < 0) {
                                    setValue('noOfNights', 0);
                                  }
                                  setValue(
                                    'noOfDays',
                                    parseInt(e?.target?.value) + 1
                                  );
                                  trigger('noOfDays');
                                }
                              })}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.noOfNights?.message}
                              </p>
                            )}
                          </div>
                          <div className="col-lg-4">
                            <FormLabel title="No. of Days" required />
                          </div>
                          <div className="col-lg-4">
                            <input
                              type="number"
                              min={0}
                              className="form-control"
                              defaultValue={formData.noOfDays}
                              {...register('noOfDays', {
                                onChange: (e) => {
                                  if (parseInt(e?.target?.value) < 0) {
                                    setValue('noOfDays', 0);
                                  }
                                }
                              })}
                              readOnly
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.noOfDays?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="col-lg-6">
                    <CustomInput
                      label="Duration"
                      defaultValue={formData?.activityDuration}
                      placeholder="0"
                      control={control}
                      name="activityDuration"
                      isRequired
                      isNumberLeftAlign
                      type="number"
                      conditions={{ min: 0 }}
                    />
                  </div>
                )}
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <div className="form-group row align-items-center">
                    <div className="col-lg-4">
                      <FormLabel title="Holiday Operation Duration" />
                    </div>
                    <div className="col-lg-8">
                      <div className="row align-items-center">
                        <div className="col-lg-6">
                          <CustomDatePicker
                            control={control}
                            name="packageStartDate"
                            dateOnly
                            hideLabel
                            isClearable
                          />
                        </div>

                        <div className="col-lg-6">
                          <CustomDatePicker
                            control={control}
                            name="packageEndDate"
                            dateOnly
                            hideLabel
                            isClearable
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.selectionOfDays}
                    name="selectionOfDays"
                    label="Holiday Operation Days"
                    options={
                      days && [{ value: 'ALL', label: 'Everyday' }, ...days]
                    }
                    isRequired
                    isOptionDisabled={handleOptionDisabled}
                    handleChange={handleDayChange}
                    isMultiSelect
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={formData?.salesChannel ?? 6} // 6 for default selection of "ALL" option
                    name="salesChannel"
                    label="Sales Channel"
                    options={dataSalesChannelList}
                    isRequired
                  />
                </div>

                <div className="col-lg-6">
                  <div className="row">
                    <div className="col-lg-4">
                      <FormLabel title="Package Booking Method" />
                    </div>
                    <div className="col-lg-8">
                      <div className="d-flex">
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input"
                            type="radio"
                            {...register('packageBookingMethod')}
                            id="inlineRadio1"
                            value={1}
                            defaultChecked={
                              formData?.packageBookingMethod === 1
                            }
                          />
                          <label
                            className="form-check-label mb-0"
                            htmlFor="inlineRadio1">
                            Send Inquiry
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input"
                            type="radio"
                            {...register('packageBookingMethod')}
                            id="inlineRadio2"
                            value={2}
                            disabled
                            readOnly
                            defaultChecked={
                              formData?.packageBookingMethod === 2
                            }
                          />
                          <label
                            className="form-check-label mb-0"
                            htmlFor="inlineRadio2">
                            Booking
                          </label>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.packageBookingMethod?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <AppCardHeader title="Video Links">
              <Button
                onClick={() => {
                  append({
                    linkUrl: ''
                  });
                }}
                type="button"
                variant="outline-primary"
                className="d-flex justify-content-between align-items-center gap-3 px-4">
                Add Video Link
              </Button>
            </AppCardHeader>

            <div className="card-body position-relative">
              <div
                className="row align-items-center"
                style={{ rowGap: '1.5rem' }}>
                {videoLinkInputList.map((videoLinkInput, index, mainArr) => (
                  <div
                    key={videoLinkInput.id}
                    className="col-lg-6 position-relative">
                    <CustomInput
                      label={`Video Link ${index + 1}`}
                      placeholder="Enter video link"
                      control={control}
                      name={`videoLinks.${index}.linkUrl`}
                    />

                    {mainArr?.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger shadow btn-xs sharp position-absolute top-50"
                        style={{
                          right: '1.4rem',
                          transform: 'translateY(-50%)'
                        }}
                        onClick={() => remove(index)}>
                        <i className="fa fa-trash"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <StepButtons
            handleStepForward={stepForward}
            isMutationLoading={isSaveLoading || isUpdateLoading}
            mutationType={packageId ? 'update' : 'save'}
            mutationButtonOnClick={() => packageId && setIsUpdateMode(true)}
            isStepForwardButtonDisabled={!packageId}
          />

          {/* <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
            <Button
              type="submit"
              onClick={() => packageId && setIsUpdateMode(true)}
              variant="primary"
              className="px-5"
              disabled={isSaveLoading || isUpdateLoading}>
              {packageId ? 'Update' : 'Save'}
            </Button>

            <Button
              type="button"
              onClick={() => stepForward()}
              disabled={!packageId}
              variant="outline-secondary"
              className="d-flex justify-content-between align-items-center gap-3 px-4">
              Continue <i className="fa-solid fa-angle-right" />
            </Button>
          </div> */}
        </form>
      )}
    </div>
  );
};

export default StepOne;

