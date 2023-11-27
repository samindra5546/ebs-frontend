import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '$tour-api/tourQueryClient';
import FormLabel from '$tour-components/common/FormLabel';
import {
  CustomEditor,
  CustomInput,
  CustomSelect
} from '$tour-components/hook-form-components/index';
import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

const StepFour = ({
  prevStep,
  formData,
  setFormData,
  handleFormSubmission,
  packageId,
  runtimeBackup,
  setRuntimeBackup,
  childPolicyData
}) => {
  const { mutate: submitForm, isLoading } = useTourPost('/tourPackages', {
    onSuccess: (data) => {
      handleFormSubmission(data);
    }
  });

  const { data: dataRefundPolicyList } = useTourQuery(
    ['refund_policies'],
    `/refundPolicies/dropdown`
  );

  const { data: dataGeneralPolicy } = useTourQuery(
    ['general_policy'],
    `/generalPolicies`
  );

  const { mutate: updateForm } = useTourPut(`/tourPackages/${packageId}`, {
    onSuccess: (data) => handleFormSubmission(data)
  });

  const { stepFour: stepFourDefaultData } = formData;
  const [calcValue, setCalValue] = useState({
    netPrice: 0,
    salePrice: 0,
    discountPrice: 0
  });

  const stepFourSchema = yup
    .object({
      childPolicyIds: yup.array().of(
        yup.object().shape({
          value: yup.number().required(),
          label: yup.string().optional()
        })
      ),
      refundPolicyId: yup
        .number()
        .transform((val, orig) => (orig == '' ? 0 : val))
        .notRequired(),
      netPrice: yup
        .number()
        .typeError('Package cost price will be number')
        .required('Net price required!')
        .min(1, 'Net price must positive number!'),
      isCurrentMarkupInPercentage:yup
          .boolean()
          .required("Current Markup type is required"),
      currentMarkUp: yup
        .number()
        .typeError('Current Markup must be a number')
        .min(0.01, 'Current Markup must be greater than 0')
        .nullable(),
      isDiscountInPercentage: yup
        .boolean()
        .required('Discount type is required!'),
      discount: yup
        .number()
        .typeError('Discount must be a number')
        .min(0, 'Discount must be greater than or equal to 0')
        .when(
          ['isDiscountInPercentage', 'netPrice', 'currentMarkUp'],
          (v, schema) => {
            return schema.test({
              test: (discount) => {
                const [isDiscountInPercentage, netPrice, currentMarkUp] = v;
                const result = calculate({
                  netVal: netPrice,
                  currentMarkUp,
                  isCurrentMarkupInPercentage,
                  defaultMarkup: dataGeneralPolicy?.defaultMarkup
                    ? dataGeneralPolicy.defaultMarkup
                    : 0,
                  isDefaultMarkupInPercentage: dataGeneralPolicy?.isDefaultMarkupInPercentage,
                  discount,
                  isDiscountInPercentage
                });

                if (result.discountPrice >= 0) {
                  return true;
                } else {
                  return false;
                }
              },
              message: 'Discount price at last 0'
            });
          }
        )
        .optional(),
      cancellationText: yup
        .string()
        .nullable()
        .max(70, 'Cancellation should be under 70 character')
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    control,
    trigger,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepFourSchema),
    defaultValues: runtimeBackup.stepFour
      ? runtimeBackup.stepFour
      : stepFourDefaultData
  });

  const onSubmit = async (data) => {
    setFormData((prev) => {
      const updatedData = { ...prev, stepFour: data };
      updateStateAndSubmit({ data: updatedData });
      return updatedData;
    });
    setRuntimeBackup((prevState) => ({ ...prevState, stepFour: null }));
  };

  const updateStateAndSubmit = ({ data }) => {
    const { stepOne, stepTwo, stepThree, stepFour } = data;
    const reqFormData = new FormData();
    reqFormData.append('packageName', stepOne.packageName);
    reqFormData.append('packageCode', stepOne.packageCode);
    reqFormData.append('locationId', stepOne.locationId);
    reqFormData.append('tourDirection', stepOne.tourDirection);
    reqFormData.append('packageMode', stepOne.packageMode);
    reqFormData.append('tourAudienceId', stepOne.suitableFor);
    reqFormData.append('travelMode', stepOne.travelMode);
    reqFormData.append('packageBookingMethod', stepOne.packageBookingMethod);
    stepOne.noOfNights && reqFormData.append('noOfNights', stepOne.noOfNights);
    stepOne.noOfDays && reqFormData.append('noOfDays', stepOne.noOfDays);
    reqFormData.append('salesChannel', stepOne.salesChannel);
    reqFormData.append('isHajjUmrahPackage', stepOne.isHajjUmrahPackage);
    reqFormData.append(
      'packageTagIds',
      stepOne.packageTag?.map((tag) => tag.value)
    );
    reqFormData.append(
      'packageCategoryIds',
      stepOne.packageCategory?.map((category) => category.value)
    );
    stepOne.packageStartDate &&
      reqFormData.append('packageStartDate', stepOne.packageStartDate);
    stepOne.packageEndDate &&
      reqFormData.append('packageEndDate', stepOne.packageEndDate);
    reqFormData.append('countryId', stepOne?.countryId ?? 0);
    reqFormData.append('cityId', stepOne?.cityId ?? 0);
    reqFormData.append('videoLink', stepOne?.videoLink ?? '');
    reqFormData.append('isActive', stepOne.status);
    reqFormData.append(
      'tourDay',
      stepOne.selectionOfDays?.map((i) => i?.label)
    );
    const imgContent = stepOne.image?.map((item, idx) => ({
      position: item?.position,
      isActive: item?.isActive,
      path: typeof item?.file === 'string' ? item.file : item?.file?.name
    }));
    reqFormData.append('tourContents', JSON.stringify(imgContent));
    stepOne.image?.length &&
      stepOne.image?.map((image) => {
        if (typeof image?.file !== 'string') {
          reqFormData.append('files', image?.file, image?.file?.name);
        }
      });
    if (stepOne?.brochurePath) {
      const isNoString = typeof stepOne.brochurePath !== 'string';
      if (isNoString) {
        reqFormData.append(
          'files',
          stepOne.brochurePath,
          stepOne.brochurePath?.name
        );
      }
      reqFormData.append(
        'brochurePath',
        isNoString ? stepOne.brochurePath?.name.trim() : stepOne.brochurePath
      );
    }

    reqFormData.append('adultMin', stepTwo.adultMin);
    reqFormData.append('adultMax', stepTwo.adultMax);
    reqFormData.append('childMin', stepTwo.childMin);
    reqFormData.append('childMax', stepTwo.childMax);
    reqFormData.append('infantMin', stepTwo.infantMin);
    reqFormData.append('infantMax', stepTwo.infantMax);
    reqFormData.append(
      'noOfPeopleForDisplay',
      stepTwo?.noOfPeopleForDisplay ?? ''
    );
    reqFormData.append('disclaimer', stepTwo?.disclaimer ?? '');
    reqFormData.append('travelTips', stepTwo?.travelTips ?? '');
    reqFormData.append('packageOverview', stepTwo?.packageOverview ?? '');
    reqFormData.append('inclusion', stepTwo?.inclusion ?? '');
    reqFormData.append('exclusion', stepTwo?.exclusion ?? '');
    reqFormData.append('additionalNote', stepTwo?.additionalNote ?? '');
    reqFormData.append(
      'tourShortDescription',
      stepTwo?.tourShortDescription ?? ''
    );

    stepOne.activityDuration &&
      reqFormData.append('activityDuration', stepOne.activityDuration);

    // STEP 3
    const itineraryContent = stepThree.itineraries?.map((item) => {
      const _content = item?.itineraryContents?.map((img) => {
        const isNotString = typeof img?.file !== 'string';
        if (img?.file && isNotString) {
          reqFormData.append('files', img?.file, img?.file?.name);
        }
        return {
          path: isNotString ? img?.file?.name : img?.file,
          position: img?.position,
          isActive: img?.isActive
        };
      });
      return {
        ...item,
        startTime: moment(item?.startTime, 'HH:mm').format('h:mm A'),
        endTime: moment(item?.endTime, 'HH:mm').format('h:mm A'),
        itineraryContents: _content
      };
    });
    if (
      stepThree?.itineraries?.length &&
      stepThree?.itineraries[0]?.itineraryContents?.[0]?.file
    ) {
      reqFormData.append('itinerarys', JSON.stringify(itineraryContent));
    }

    reqFormData.append('packageCostPricePerPerson', stepFour.netPrice);
    reqFormData.append('cancellationText', stepFour?.cancellationText ?? '');
    if (stepFour.currentMarkUp) {
      reqFormData.append('currentMarkUp', parseInt(stepFour.currentMarkUp));
    }

    reqFormData.append(
      'isGeneralDiscountApplicable',
      stepFour.discount ? true : false
    );
    reqFormData.append(
      'isDiscountInPercentage',
      stepFour?.isDiscountInPercentage
    );
    if (stepFour.discount) {
      reqFormData.append('generalDiscount', parseInt(stepFour.discount));
    }
    if (stepFour.refundPolicyId > 0) {
      reqFormData.append('refundPolicyId', stepFour.refundPolicyId);
    }
    reqFormData.append('otherPolicy', stepFour?.otherPolicy ?? '');
    if (stepFour.childPolicyIds?.length) {
      stepFour.childPolicyIds?.map((item) =>
        reqFormData.append('childPolicyIds', item?.value)
      );
    } else {
      reqFormData.append('childPolicyIds', '');
    }

    if (!reqFormData.has('files')) {
      const file = new File([], 'empty.jpg', { type: 'images/jpg' });
      reqFormData.append('files', file, 'empty');
    }
    reqFormData.append('isCurrentMarkUpInPercentage',stepFour?.isCurrentMarkupInPercentage);

    if (packageId) {
      updateForm(reqFormData);
    } else {
      submitForm(reqFormData);
    }
  };

  const netVal = watch('netPrice');
  const currentMarkUp = watch('currentMarkUp');
  const isCurrentMarkupInPercentage = watch('isCurrentMarkupInPercentage');
  const discount = watch('discount');
  const isDiscountInPercentage = watch('isDiscountInPercentage');

  const calculate = ({
    netVal,
    currentMarkUp,
    isCurrentMarkupInPercentage,
    defaultMarkup,
    isDefaultMarkupInPercentage,
    discount,
    isDiscountInPercentage
  }) => {
    const net = parseFloat(netVal);
    const current = parseFloat(currentMarkUp);
    const dis = parseFloat(discount);

    let _net;
    if(isDefaultMarkupInPercentage){
      _net = net ? net + (net * defaultMarkup) / 100 : 0;
    }else{
      _net = net ? net + parseFloat(defaultMarkup) : 0;
    }
    // const _net = net ? net + net * parseFloat(defaultMarkup) : 0;
    let _current;
    if(isCurrentMarkupInPercentage){
      _current = current ? net + (net * current) / 100 : 0;
    }else{
      _current = current ? net + current : 0;
    }
    // const _current = current ? net + (net * current) / 100 : 0;
    let _discount = 0;

    if (dis && current) {
      _discount = isDiscountInPercentage
        ? _current - (_current * dis) / 100
        : _current - dis;
    } else if (dis && !current) {
      _discount = isDiscountInPercentage
        ? _net - (_net * dis) / 100
        : _net - dis;
    }

    return {
      netPrice: _net,
      salePrice: _current,
      discountPrice: _discount
    };
  };

  const handleNumberFieldBlur = (name) => {
    const val = watch(name);
    if (!val) {
      setValue(name, 0);
    }
  };
  const handleNumberFieldFocus = (name) => {
    const val = watch(name);
    if (!val) {
      setValue(name, '');
    }
  };

  const handlePrevious = () => {
    const data = getValues();
    setRuntimeBackup((prevState) => ({ ...prevState, stepFour: data }));
    prevStep();
  };

  useEffect(() => {
    setCalValue(
      calculate({
        netVal,
        currentMarkUp,
        isCurrentMarkupInPercentage,
        defaultMarkup: dataGeneralPolicy?.defaultMarkup
          ? dataGeneralPolicy.defaultMarkup
          : 0,
        isDefaultMarkupInPercentage: dataGeneralPolicy?.isDefaultMarkupInPercentage,
        discount,
        isDiscountInPercentage
      })
    );
  }, [
    netVal,
    currentMarkUp,
    isCurrentMarkupInPercentage,
    discount,
    dataGeneralPolicy?.defaultMarkup,
    dataGeneralPolicy?.isDefaultMarkupInPercentage,
    isDiscountInPercentage
  ]);

  useEffect(() => {
    if (stepFourDefaultData?.refundPolicyId) {
      setValue('refundPolicyId', stepFourDefaultData?.refundPolicyId);
    }
  }, [dataRefundPolicyList]);

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <h4 className="mt-3 fw-bold fs-3">Policy Setup</h4>
            <hr />
            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  name="refundPolicyId"
                  control={control}
                  label="Refund Policy"
                  options={dataRefundPolicyList?.map((refundPolicy) => ({
                    value: refundPolicy?.id,
                    label: refundPolicy?.displayName
                  }))}
                  defaultValue={stepFourDefaultData?.refundPolicyId}
                />
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3">
                  <CustomSelect
                    control={control}
                    defaultValue={stepFourDefaultData?.childPolicyIds}
                    name="childPolicyIds"
                    label="Child Policy"
                    options={childPolicyData}
                    isMultiSelect
                  />
                </div>
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomInput
                  label="Cancellation"
                  defaultValue={formData?.cancellationText}
                  placeholder="Write Cancellation"
                  control={control}
                  name="cancellationText"
                  isMultiline
                  conditions={{ rows: 2 }}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="mb-2">
                  <FormLabel title="Other Policy" />
                </div>
                <CustomEditor control={control} name="otherPolicy" />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.otherPolicy?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h4 className="mt-3 fw-bold fs-3">Package Price</h4>
            <hr />

            <div>
              <div className="row">
                <div className="offset-lg-6 col-lg-6 card border p-3">
                  <div className="row">
                    <div className="col-8">
                      <FormLabel title="Package Cost Price :" required xl />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.netPrice?.message}
                        </p>
                      )}
                    </div>
                    <div className="col-4">
                      <input
                        {...register('netPrice')}
                        type="number"
                        min={0}
                        id="netPrice"
                        className="form-control text-end"
                        defaultValue={stepFourDefaultData?.netPrice}
                        placeholder="0"
                        onBlur={() => handleNumberFieldBlur('netPrice')}
                        onFocus={() => handleNumberFieldFocus('netPrice')}
                      />
                    </div>
                  </div>

                  {/*<div className="row mt-3">*/}
                  {/*  <div className="col-8">*/}
                  {/*    <FormLabel title="Default Mark Up% :" xl />*/}
                  {/*  </div>*/}
                  {/*  <h4 className="col-4 text-end">*/}
                  {/*    <span id="defaultMarkupPer">*/}
                  {/*      {dataGeneralPolicy?.defaultMarkup}*/}
                  {/*    </span>{' '}*/}
                  {/*    %*/}
                  {/*  </h4>*/}
                  {/*</div>*/}

                  <div className="row mt-3">
                    <div className="col-8">
                      <div className="d-flex align-items-center gap-3">
                        <FormLabel title="Default Mark Up :" xl />
                        <Controller
                            name="isDefaultMarkupInPercentage"
                            control={control}
                            defaultValue={
                              stepFourDefaultData?.isDefaultMarkupInPercentage
                            }
                            render={({ field: { value, onChange } }) => (
                                <div>
                                  <div className="form-check form-check-inline cursor-pointer">
                                    <input
                                        disabled={true}
                                        className="form-check-input me-0"
                                        type="radio"
                                        checked={dataGeneralPolicy?.isDefaultMarkupInPercentage === false}
                                        onChange={() => {
                                          onChange(false);
                                          trigger();
                                        }}
                                        id="inlineRadio1"
                                    />
                                    <label
                                        className="form-check-label"
                                        htmlFor="inlineRadio1">
                                      Amount
                                    </label>
                                  </div>
                                  <div className="form-check form-check-inline cursor-pointer">
                                    <input
                                        disabled={true}
                                        className="form-check-input me-0"
                                        type="radio"
                                        checked={dataGeneralPolicy?.isDefaultMarkupInPercentage === true}
                                        onChange={() => {
                                          onChange(true);
                                          trigger();
                                        }}
                                        id="inlineRadio2"
                                    />
                                    <label
                                        className="form-check-label"
                                        htmlFor="inlineRadio2">
                                      Percentage
                                    </label>
                                  </div>
                                </div>
                            )}
                        />
                      </div>
                    </div>
                    <div className="col-4">
                      <input
                          disabled={true}
                          {...register('defaultMarkup')}
                          type="number"
                          min={0}
                          max={100}
                          className="text-end form-control"
                          id="defaultMarkupPer"
                          defaultValue={dataGeneralPolicy?.defaultMarkup}
                          // placeholder="0"
                          onBlur={() => handleNumberFieldBlur('defaultMarkup')}
                          onFocus={() => handleNumberFieldFocus('defaultMarkup')}
                      />
                      {errors && (
                          <p className="text-danger m-0">
                            {errors.defaultMarkup?.message}
                          </p>
                      )}
                    </div>
                  </div>

                  <div className="row mt-2">
                    <div className="col-8">
                      <FormLabel title="Package Price (Default Markup) :" xl />
                    </div>
                    <h4 className="col-4 text-end">
                      {/* <span id="priceDefaultMarkup"></span> BDT */}
                      {calcValue.netPrice.toFixed(2)} BDT
                    </h4>
                  </div>

                  {/*<div className="row mt-3">*/}
                  {/*  <div className="col-8">*/}
                  {/*    <FormLabel title="Current Markup :" xl />*/}
                  {/*  </div>*/}
                  {/*  <div className="col-4">*/}
                  {/*    <input*/}
                  {/*      {...register('currentMarkUp')}*/}
                  {/*      className="text-end form-control"*/}
                  {/*      type="number"*/}
                  {/*      max={100}*/}
                  {/*      min={0}*/}
                  {/*      id="currentMarkupPer"*/}
                  {/*      defaultValue={stepFourDefaultData?.currentMarkUp ?? 0}*/}
                  {/*      placeholder="0"*/}
                  {/*      onBlur={() => handleNumberFieldBlur('currentMarkUp')}*/}
                  {/*      onFocus={() => handleNumberFieldFocus('currentMarkUp')}*/}
                  {/*    />*/}
                  {/*    {errors && (*/}
                  {/*      <p className="text-danger m-0">*/}
                  {/*        {errors.currentMarkUp?.message}*/}
                  {/*      </p>*/}
                  {/*    )}*/}
                  {/*  </div>*/}
                  {/*</div>*/}

                  <div className="row mt-3">
                    <div className="col-8">
                      <div className="d-flex align-items-center gap-3">
                        <FormLabel title="Current Markup :" xl />
                        <Controller
                            name="isCurrentMarkupInPercentage"
                            control={control}
                            defaultValue={
                              stepFourDefaultData?.isCurrentMarkupInPercentage
                            }
                            render={({ field: { value, onChange } }) => (
                                <div>
                                  <div className="form-check form-check-inline cursor-pointer">
                                    <input
                                        className="form-check-input me-0"
                                        type="radio"
                                        checked={value === false}
                                        onChange={() => {
                                          onChange(false);
                                          trigger();
                                        }}
                                        id="inlineRadio1"
                                    />
                                    <label
                                        className="form-check-label"
                                        htmlFor="inlineRadio1">
                                      Amount
                                    </label>
                                  </div>
                                  <div className="form-check form-check-inline cursor-pointer">
                                    <input
                                        className="form-check-input me-0"
                                        type="radio"
                                        checked={value === true}
                                        onChange={() => {
                                          onChange(true);
                                          trigger();
                                        }}
                                        id="inlineRadio2"
                                    />
                                    <label
                                        className="form-check-label"
                                        htmlFor="inlineRadio2">
                                      Percentage
                                    </label>
                                  </div>
                                </div>
                            )}
                        />
                      </div>
                    </div>
                    <div className="col-4">
                      <input
                          {...register('currentMarkUp')}
                          type="number"
                          min={0}
                          className="text-end form-control"
                          id="currentMarkupPer"
                          defaultValue={stepFourDefaultData?.currentMarkUp ?? 0}
                          placeholder="0"
                          onBlur={() => handleNumberFieldBlur('currentMarkUp')}
                          onFocus={() => handleNumberFieldFocus('currentMarkUp')}
                      />
                      {errors && (
                          <p className="text-danger m-0">
                            {errors.currentMarkUp?.message}
                          </p>
                      )}
                    </div>
                  </div>

                  <div className="row mt-2">
                    <div className="col-8">
                      <FormLabel title="Package Sales Price (Web) :" xl />
                    </div>
                    <h4 className="col-4 text-end">
                      {/* <span id="packageSalesPriceWeb"></span> BDT */}
                      {currentMarkUp
                        ? calcValue.salePrice.toFixed(2)
                        : calcValue.netPrice.toFixed(2)}{' '}
                      BDT
                    </h4>
                  </div>

                  <div className="row mt-3">
                    <div className="col-8">
                      <div className="d-flex align-items-center gap-3">
                        <FormLabel title="Discount in Web :" xl />
                        <Controller
                          name="isDiscountInPercentage"
                          control={control}
                          defaultValue={
                            stepFourDefaultData?.isDiscountInPercentage
                          }
                          render={({ field: { value, onChange } }) => (
                            <div>
                              <div className="form-check form-check-inline cursor-pointer">
                                <input
                                  className="form-check-input me-0"
                                  type="radio"
                                  checked={value === false}
                                  onChange={() => {
                                    onChange(false);
                                    trigger();
                                  }}
                                  id="inlineRadio1"
                                />
                                <label
                                  className="form-check-label"
                                  htmlFor="inlineRadio1">
                                  Amount
                                </label>
                              </div>
                              <div className="form-check form-check-inline cursor-pointer">
                                <input
                                  className="form-check-input me-0"
                                  type="radio"
                                  checked={value === true}
                                  onChange={() => {
                                    onChange(true);
                                    trigger();
                                  }}
                                  id="inlineRadio2"
                                />
                                <label
                                  className="form-check-label"
                                  htmlFor="inlineRadio2">
                                  Percentage
                                </label>
                              </div>
                            </div>
                          )}
                        />
                      </div>
                    </div>
                    <div className="col-4">
                      <input
                        {...register('discount')}
                        type="number"
                        min={0}
                        id="discountWeb"
                        className="text-end form-control"
                        placeholder="0"
                        defaultValue={stepFourDefaultData?.discount ?? 0}
                        onBlur={() => handleNumberFieldBlur('discount')}
                        onFocus={() => handleNumberFieldFocus('discount')}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.discount?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between">
                    <FormLabel
                      title="Discounted Package Sales Price (Web) :"
                      xl
                    />

                    <h4 className="text-end">
                      {discount
                        ? calcValue.discountPrice.toFixed(2)
                        : currentMarkUp
                          ? calcValue?.salePrice.toFixed(2)
                          : calcValue.netPrice.toFixed(2)}{' '}
                      BDT
                    </h4>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end align-items-center gap-2">
              <Button
                variant="outline-secondary"
                className="px-5"
                onClick={handlePrevious}
                disabled={isLoading}>
                Previous
              </Button>

              <Button
                variant="secondary"
                className="px-5"
                type="submit"
                disabled={isLoading}>
                {packageId ? 'Update' : 'Confirm'}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default StepFour;
