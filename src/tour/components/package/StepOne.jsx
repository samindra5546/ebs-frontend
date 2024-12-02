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

const StepOne = ({
  nextStep,
  formData,
  setFormData,
  categories,
  tags,
  days,
  packageId,
  setPackageId,
  handleFormSubmission,
  render,
  isDetailsLoading
}) => {
  const stepOneData = formData?.stepOne;

  // const { isLoading, updateStateAndSubmit } = useTourPackage({
  //   packageId,
  //   handleFormSubmission
  // });

  const [isUpdateMode, setIsUpdateMode] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors, isValid, dirtyFields },
    trigger,
    getValues
  } = useHookForm({
    schema: stepOneSchema,
    defaultValues: stepOneData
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

  const { mutate: saveStep, isLoading: isSaveLoading } = usePostMutation(
    '/tourPackages/save/stepOne',
    {
      onSuccess: ({ data: saveResponse }) => {
        setPackageId(saveResponse?.data?.packageId);
        setValue('packageCode', saveResponse?.data?.packageCode);
        updateCentralState();
        nextStep();
      }
    }
  );

  const { mutate: updateStep, isLoading: isUpdateLoading } = usePutMutation(
    '/tourPackages/update/stepOne',
    {
      onSuccess: ({ data: updateResponse }) => {
        setValue('packageCode', updateResponse?.data?.packageCode);
        updateCentralState();
        nextStep();
      }
    }
  );

  const onSubmit = async (data) => {
    console.log('🚀 ~ onSubmit ~ data:', data);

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
      packageName,
      // packageCode,
      locationId: Number(locationId),
      tourDirection,
      packageTagIds: packageTag?.map((eachTag) => eachTag?.value),
      packageCategoryIds: packageCategory?.map(
        (eachCategory) => eachCategory?.value
      ),
      travelMode,
      tourAudiences: JSON.stringify(
        tourAudiences?.map((item) => ({
          id: item.id,
          name: item.name
        }))
      ),
      packageMode,
      activityDuration,
      noOfNights: Number(noOfNights),
      noOfDays,
      packageStartDate: moment(packageStartDate).format('YYYY-MM-DD'),
      packageEndDate: moment(packageEndDate).format('YYYY-MM-DD'),
      tourDay: selectionOfDays?.map((i) => i?.label),
      videoLinks: videoLinks?.map((eachLink) => eachLink?.linkUrl),
      salesChannel: Number(salesChannel),
      packageBookingMethod: Number(packageBookingMethod),
      isHajjUmrahPackage
    };
    console.log('🚀 ~ onSubmit ~ payload:', payload);

    if (isUpdateMode) {
      updateStep(payload);
    } else {
      saveStep(payload);
    }

    // setFormData((prev) => {
    //   const updatedData = {
    //     ...prev,
    //     stepOne: data
    //   };

    //   if (isUpdateCall) {
    //     updateStateAndSubmit({ data: updatedData });
    //   }
    //   return updatedData;
    // });

    // if (!isUpdateCall) {
    //   nextStep();
    // }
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
    setValue('noOfNights', undefined);
    setValue('noOfDays', undefined);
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

    setValue('noOfNights', undefined);
    setValue('noOfDays', undefined);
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
            isValid,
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
                    label="Tour Code"
                    defaultValue={stepOneData.packageCode}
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
                    defaultValue={stepOneData.packageName}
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
                    defaultValue={stepOneData?.locationId}
                    name="locationId"
                    label="Location/Tour For"
                    options={dataLocationList}
                    handleChange={handleLocationChange}
                    isRequired
                  />
                </div>

                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={stepOneData?.tourDirection}
                    name="tourDirection"
                    label="Tour Direction"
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
                    defaultValue={stepOneData.countryName}
                    placeholder="Select Location"
                    name="countryName"
                    control={control}
                    conditions={{ disabled: true }}
                  />
                </div>

                <div className="col-lg-6">
                  <CustomInput
                    label="City"
                    defaultValue={stepOneData.cityName}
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
                    defaultValue={stepOneData?.packageCategory}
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
                    defaultValue={stepOneData?.packageTag}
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
                    defaultValue={stepOneData?.travelMode}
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
            <AppCardHeader title="Validity Period">
              {/* <CustomConfirmationCheck
              control={control}
              name="status"
              label="Package Status"
              type="switch"
              position="9/3"
              inlineLabel
              isSwitchSingleItem
              className="align-items-center me-1"
              options={[
                { value: true, label: '' },
                { value: false, label: '' }
              ]}
              defaultValue={stepOneData.status}
              fieldName="package"
            /> */}
            </AppCardHeader>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    defaultValue={stepOneData?.packageMode}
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
                              defaultValue={stepOneData.noOfNights}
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
                              defaultValue={stepOneData.noOfDays}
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
                      defaultValue={stepOneData?.activityDuration}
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
                      <FormLabel title="Tour Operation Duration" />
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
                    defaultValue={stepOneData?.selectionOfDays}
                    name="selectionOfDays"
                    label="Tour Operation Days"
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
                    defaultValue={stepOneData?.salesChannel ?? 6} // 6 for default selection of "ALL" option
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
                              stepOneData?.packageBookingMethod === 1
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
                              stepOneData?.packageBookingMethod === 2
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
                style={{ rowGap: '1rem' }}>
                {/* <div className="col-lg-6">
                <div className="row justify-content-between">
                  <div className="col-lg-4">
                    <FormLabel title="Brochure Upload" />
                  </div>
                  <div
                    className="col-lg-8"
                    style={{
                      maxHeight: 200
                    }}>
                    <BrochureUpload control={control} />
                  </div>
                </div>
              </div> */}

                {videoLinkInputList.map((videoLinkInput, index) => (
                  <div key={videoLinkInput.id} className="col-lg-6">
                    <div className="d-flex gap-2 align-items-center">
                      <CustomInput
                        label={`Video Link ${index + 1}`}
                        placeholder="Enter video link"
                        control={control}
                        name={`videoLinks.${index}.linkUrl`}
                      />

                      <button
                        type="button"
                        className="btn btn-danger shadow btn-xs sharp"
                        onClick={() => remove(index)}>
                        <i className="fa fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* <>
          <PackageImageTable
            control={control}
            setValue={setValue}
            watch={watch}
            name="image"
            errors={errors}
            isEditMode={false}
            trigger={trigger}
          />
          {errors && (
            <p className="text-danger m-0">
              {errors.image?.message || errors.image?.root?.message}
            </p>
          )}
        </> */}

          <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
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
      )}
    </div>
  );
};

export default StepOne;

