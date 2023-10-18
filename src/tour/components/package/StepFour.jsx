import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';

const StepFour = ({ prevStep, formData, setFormData, handleFormSubmission }) => {
  const {
    mutateAsync: submitForm,
    isLoading,
    isSuccess,
    data: responseData,
  } = useTourPost('/tourPackages', {
    onSuccess: () => handleFormSubmission(),
  });
  const { stepFour: stepFourDefaultData } = formData;
  const [calcValue, setCalValue] = useState({
    netPrice: 0,
    salePrice: 0,
    discountPrice: 0,
  });

  const stepFourSchema = yup
    .object({
      refundPolicyId: yup.number(),
      netPrice: yup.number().required('Net price required!').min(1, 'Net price must positive number!'),
      currentMarkup: yup.number().typeError('Current markup must be a number!'),
      discount: yup.number().typeError('Discount must be a number!'),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    mode: 'all',
    resolver: yupResolver(stepFourSchema),
    defaultValues: stepFourDefaultData,
  });

  const onSubmit = async (data) => {
    setFormData((prev) => ({ ...prev, stepFour: data }));

    const reqFormData = new FormData();

    const { stepOne, stepTwo } = formData;

    reqFormData.append('packageName', stepOne.packageName);
    reqFormData.append('packageCode', stepOne.packageCode);
    reqFormData.append('locationId', stepOne.locationId);
    reqFormData.append('tourDirection', stepOne.tourDirection);
    reqFormData.append('packageMode', stepOne.packageMode);
    reqFormData.append('suitableFor', stepOne.suitableFor);
    reqFormData.append('cancellationText', data.cancellationText);
    reqFormData.append('travelMode', stepOne.travelMode);
    reqFormData.append('packageBookingMethod', stepOne.packageBookingMethod);
    reqFormData.append('activityDuration', 0);
    reqFormData.append('noOfNights', stepOne.noOfNights);
    reqFormData.append('noOfDays', stepOne.noOfDays);
    reqFormData.append('salesChannel', stepOne.salesChannel);
    reqFormData.append('netPrice', data.netPrice);
    reqFormData.append('currentMarkUp', data.currentMarkup);
    reqFormData.append('isGeneralDiscountApplicable', data.discount ? true : false);
    reqFormData.append('isHajjUmrahPackage', stepOne.isHajjUmrahPackage);
    reqFormData.append('generalDiscountPercentage', data.discount);
    reqFormData.append(
      'packageTagIds',
      stepOne.packageTag?.map((tag) => tag.value),
    );
    reqFormData.append(
      'packageCategoryIds',
      stepOne.packageCategory?.map((category) => category.value),
    );
    reqFormData.append('packageOverview', stepTwo.packageOverview);
    reqFormData.append('inclusion', stepTwo.inclusion);
    reqFormData.append('exclusion', stepTwo.exclusion);
    reqFormData.append('brochurePath', '');
    reqFormData.append('refundPolicyId', data.refundPolicyId);
    reqFormData.append('otherPolicy', data.otherPolicy);
    reqFormData.append('adultMin', stepTwo.adultMin);
    reqFormData.append('adultMax', stepTwo.adultMax);
    reqFormData.append('childMin', stepTwo.childMin);
    reqFormData.append('childMax', stepTwo.childMax);
    reqFormData.append('infantMin', stepTwo.infantMin);
    reqFormData.append('infantMax', stepTwo.infantMax);
    reqFormData.append('noOfPeopleForDisplay', stepTwo.suitableCustomerNumber);
    reqFormData.append('disclaimer', stepTwo.disclaimer);
    reqFormData.append('travelTips', stepTwo.travelTips);
    reqFormData.append('packageStartDate', stepOne.packageStartDate);
    reqFormData.append('packageEndDate', stepOne.packageEndDate);
    reqFormData.append('countryId', stepOne.countryId);
    reqFormData.append('cityId', stepOne.cityId);

    stepOne.image?.length &&
      stepOne.image?.map((image) => {
        reqFormData.append('files', image?.file, image?.file?.name);
      });

    await submitForm(reqFormData);
  };

  const {
    isSuccess: isSuccessRefundPolicyList,
    isLoading: isLoadingRefundPolicyList,
    isError: isErrorRefundPolicyList,
    error: errorRefundPolicyList,
    data: dataRefundPolicyList,
  } = useTourQuery(['refund_policies'], `/refundPolicies?page=1&size=500`);

  const {
    isSuccess: isSuccessGeneralPolicy,
    isLoading: isLoadingGeneralPolicy,
    isError: isErrorGeneralPolicy,
    error: errorGeneralPolicy,
    data: dataGeneralPolicy,
  } = useTourQuery(['general_policy'], `/generalPolicies`);

  // }
  const netVal = watch('netPrice');
  const currentMarkup = watch('currentMarkup');
  const discount = watch('discount');

  const calculate = () => {
    const net = Number(netVal);
    const current = Number(currentMarkup);
    const dis = Number(discount);
    const defaultMarkup = dataGeneralPolicy?.defaultMarkup ? dataGeneralPolicy?.defaultMarkup / 100 : 0;

    const _net = net ? net + net * Number(defaultMarkup) : 0;
    const _current = current ? net + (net * current) / 100 : 0;

    setCalValue({
      netPrice: _net,
      salePrice: _current,
      discountPrice:
        dis && current ? _current - (_current * dis) / 100 : dis && !current ? _net - (_net * dis) / 100 : _net,
    });
  };

  const handleBlurInput = (fieldName) => {
    setValue(fieldName, '');
  };

  useEffect(() => {
    calculate();
  }, [netVal, currentMarkup, discount]);

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">Refund Policy</label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="refundPolicyId"
                    className="form-select"
                    // defaultValue={formData.refundPolicyId}
                    {...register('refundPolicyId')}
                  >
                    <option value="1">--Select--</option>
                    {dataRefundPolicyList?.content?.map((refundPolicy, index) => {
                      return (
                        <option key={index} value={refundPolicy.id}>
                          {refundPolicy.name}
                        </option>
                      );
                    })}
                  </select>
                  {errors && <p className="text-danger m-0">{errors.refundPolicyId?.message}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">Child Policy</label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="childPolicyId"
                    className="form-select"
                    // defaultValue={formData.childPolicyId}
                    {...register('childPolicyId')}
                  >
                    <option value="">Select</option>
                    <option value="childPolicy 1">childPolicy 1</option>
                    <option value="childPolicy 2">childPolicy 2</option>
                  </select>
                  {errors && <p className="text-danger m-0">{errors.childPolicyId?.message}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">Other Policy</label>
              <div className="row">
                <div className="col-lg-12">
                  <input
                    name="otherPolicy"
                    className="form-control"
                    // defaultValue={formData.otherPolicy}
                    {...register('otherPolicy')}
                  />

                  {errors && <p className="text-danger m-0">{errors.otherPolicy?.message}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">Cancellation cancellationText</label>
              <div className="row">
                <div className="col-lg-12">
                  <textarea
                    rows={3}
                    name="cancellationText"
                    className="form-control"
                    style={{ height: 'unset !important', minHeight: 'auto' }}
                    // defaultValue={formData.cancellationText}
                    placeholder="cancellationText"
                    {...register('cancellationText')}
                  ></textarea>
                  {errors && <p className="text-danger m-0">{errors.cancellationText?.message}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>

        <h4 className="mt-3">Payment Details</h4>
        <hr />

        <div>
          <div className="row">
            <div className="offset-lg-6 col-lg-6 card border py-2">
              <div className="row">
                <div className="col-6">
                  <h4>
                    Package Net Price :<span className="text-danger ps-1">*</span>
                  </h4>
                  {errors && <p className="text-danger m-0">{errors.netPrice?.message}</p>}
                </div>
                <div className="col-6">
                  <input
                    {...register('netPrice')}
                    type="text"
                    id="netPrice"
                    className="form-control text-end"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="row mt-2">
                <h4 className="col-6">Default Mark Up% :</h4>
                {/* <input
                  type="text"
                  id="defaultMarkupPer"
                  onKeyUp={calculate}
                /> */}

                <h4 className="col-6 text-end">
                  <span id="defaultMarkupPer">{dataGeneralPolicy?.defaultMarkup}</span> %
                </h4>
              </div>

              <div className="row mt-2">
                <h4 className="col-6">Package Price (Default Markup) :</h4>
                <h4 className="col-6 text-end">
                  {/* <span id="priceDefaultMarkup"></span> BDT */}
                  {calcValue.netPrice.toFixed(2)} BDT
                </h4>
              </div>

              <div className="row mt-2">
                <h4 className="col-6">Current Markup :</h4>
                <div className="col-6">
                  <input
                    {...register('currentMarkup')}
                    className="text-end form-control"
                    type="text"
                    id="currentMarkupPer"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="row mt-2">
                <h4 className="col-6">Package Sales Price (Web) :</h4>
                <h4 className="col-6 text-end">
                  {/* <span id="packageSalesPriceWeb"></span> BDT */}
                  {calcValue.salePrice.toFixed(2)} BDT
                </h4>
              </div>

              <div className="row">
                <h4 className="col-6">Discount in Web :</h4>
                <div className="col-6">
                  <input
                    {...register('discount')}
                    type="text"
                    id="discountWeb"
                    className="text-end form-control"
                    placeholder="0"
                  />
                </div>
              </div>

              <hr />

              <div className="d-flex justify-content-between">
                <h4>Discounted Package Sales Price (Web) :</h4>
                <h4>
                  {/* <span id="discountedPriceWeb"></span> BDT */}
                  {calcValue.discountPrice.toFixed(2)} BDT
                </h4>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                <Button variant="secondary" onClick={prevStep} disabled={isLoading}>
                  Previous
                </Button>

                <Button variant="primary" type="submit" disabled={isLoading}>
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default StepFour;
