import React from "react";
import { Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";

const StepFour = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const { packageName, tourCode } = formData;

  const org_schema = yup
    .object({
      // inclusion: yup
      //   .string()
      //   .trim()
      //   .required("Inclusion required")
      //   .max(200, "Inclusion should be less than 200 characters"),
      // exclusion: yup
      //   .string()
      //   .trim()
      //   .required("Exclusion required")
      //   .max(200, "Exclusion should be less than 200 characters"),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    formState: { errors },
    control,
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
    defaultValues: { formData },
  });

  const onSubmit = (data) => {
    setFormData({ ...formData, ...data });

    console.log("data", data);
    console.log("formData", formData);

    let obj = {};
    obj.packageName = formData.packageName;
    obj.packageCode = formData.packageCode;
    obj.locationId = parseInt(formData.locationId);
    obj.tourDirection = formData.tourDirection;
    obj.packageMode = "NIGHT_STAY";
    // obj.packageMode = formData.packageMode;
    obj.suitableFor = "FRIENDS";
    // obj.suitableFor = formData.suitableFor;
    obj.cancellationText = "formData.cancellationText";
    // obj.cancellationText = formData.cancellationText;
    obj.travelMode = "WITH_FLIGHT";
    // obj.travelMode = formData.travelMode;
    obj.activityDuration = 0;
    // obj.activityDuration = formData.activityDuration;
    obj.noOfNights = 0;
    // obj.noOfNights = formData.noOfNights;
    obj.noOfDays = 0;
    // obj.noOfDays = formData.noOfDays;
    obj.salesChannel = 0;
    // obj.salesChannel = formData.salesChannel;
    obj.netPrice = 0;
    // obj.netPrice = formData.netPrice;
    obj.currentMarkUp = 0;
    // obj.currentMarkUp = formData.currentMarkUp;
    obj.isGeneralDiscountApplicable = true;
    // obj.isGeneralDiscountApplicable = formData.isGeneralDiscountApplicable;
    obj.isHajjUmrahPackage = true;
    // obj.isHajjUmrahPackage = formData.isHajjUmrahPackage;
    obj.generalDiscountPercentage = 0;
    // obj.generalDiscountPercentage = formData.generalDiscountPercentage;
    // obj.packageOverview = "formData.packageOverview";
    obj.packageOverview = formData.packageOverview;
    obj.packageBookingSteps = "formData.packageBookingSteps";
    // obj.packageBookingSteps = formData.packageBookingSteps;
    obj.facilityAtOnce = "formData.facilityAtOnce";
    // obj.facilityAtOnce = formData.facilityAtOnce;
    obj.additionalInformation = "formData.additionalInformation";
    // obj.additionalInformation = formData.additionalInformation;
    obj.inclusion = "formData.inclusion";
    // obj.inclusion = formData.inclusion;
    obj.exclusion = "formData.exclusion";
    // obj.exclusion = formData.exclusion;
    obj.brochurePath = "formData.brochurePath";
    // obj.brochurePath = formData.brochurePath;
    obj.refundPolicyId = 2;
    // obj.refundPolicyId = formData.refundPolicyId;
    obj.otherPolicy = "formData.otherPolicy";
    // obj.otherPolicy = formData.otherPolicy;
    obj.adultMin = 0;
    // obj.adultMin = formData.adultMin;
    obj.adultMax = 0;
    // obj.adultMax = formData.adultMax;
    obj.childMin = 0;
    // obj.childMin = formData.childMin;
    obj.childMax = 0;
    // obj.childMax = formData.childMax;
    obj.infantMin = 0;
    // obj.infantMin = formData.infantMin;
    obj.infantMax = 0;
    // obj.infantMax = formData.infantMax;
    obj.noOfPeopleForDisplay = "formData.noOfPeopleForDisplay";
    // obj.noOfPeopleForDisplay = formData.noOfPeopleForDisplay;
    obj.disclaimer = "formData.disclaimer";
    // obj.disclaimer = formData.disclaimer;
    obj.travelTips = "formData.travelTips";
    // obj.travelTips = formData.travelTips;
    obj.packageStartDate = "2023-09-27";
    // obj.packageStartDate = formData.packageStartDate;
    obj.packageEndDate = "2023-09-27";
    // obj.packageEndDate = formData.packageEndDate;
    obj.countryId = formData.countryId;
    obj.cityId = formData.cityId;

    console.log("-------obj------", obj);

    let str = `{
      "packageName": "stringPPPPPPP",
      "packageCode": "string",
      "locationId": 10,
      "tourDirection": "IN_BOUND",
      "packageMode": "NIGHT_STAY",
      "suitableFor": "FRIENDS",
      "cancellationText": "string",
      "travelMode": "WITH_FLIGHT",
      "activityDuration": 0,
      "noOfNights": 0,
      "noOfDays": 0,
      "salesChannel": 0,
      "netPrice": 0,
      "currentMarkUp": 0,
      "isGeneralDiscountApplicable": true,
      "isHajjUmrahPackage": true,
      "generalDiscountPercentage": 0,
      "packageOverview": "string",
      "packageBookingSteps": "string",
      "facilityAtOnce": "string",
      "additionalInformation": "string",
      "inclusion": "string",
      "exclusion": "string",
      "brochurePath": "string",
      "refundPolicyId": 2,
      "otherPolicy": "string",
      "adultMin": 0,
      "adultMax": 0,
      "childMin": 0,
      "childMax": 0,
      "infantMin": 0,
      "infantMax": 0,
      "noOfPeopleForDisplay": "string",
      "disclaimer": "string",
      "travelTips": "string",
      "packageStartDate": "2023-09-27",
      "packageEndDate": "2023-09-27",
      "countryId": 1,
      "cityId": 1
    }`;

    axios
      .post("http://192.168.168.60:8089/api/v1/tourPackages", obj)
      .then(function (response) {
        console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });

    nextStep();
  };

  const {
    isSuccess: isSuccessRefundPolicyList,
    isLoading: isLoadingRefundPolicyList,
    isError: isErrorRefundPolicyList,
    error: errorRefundPolicyList,
    data: dataRefundPolicyList,
  } = useQuery(["refund_policies"], async () => {
    const { data } = await axios.get(
      "http://192.168.168.60:8089/api/v1/refundPolicies?page=1&size=500",
    );
    return data.content;
  });

  console.log("dataRefundPolicyList", dataRefundPolicyList);

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Refund Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="refundPolicyId"
                    className="form-select"
                    defaultValue={formData.refundPolicyId}
                    {...register("refundPolicyId")}
                  >
                    <option value="">--Select--</option>
                    {dataRefundPolicyList?.map((refundPolicy, index) => {
                      return (
                        <option key={index} value={refundPolicy.id}>
                          {refundPolicy.name}
                        </option>
                      );
                    })}
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.refundPolicyId?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Child Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="childPolicyId"
                    className="form-select"
                    defaultValue={formData.childPolicyId}
                    {...register("childPolicyId")}
                  >
                    <option value="">Select</option>
                    <option value="childPolicy 1">childPolicy 1</option>
                    <option value="childPolicy 2">childPolicy 2</option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.childPolicyId?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Other Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="otherPolicy"
                    className="form-select"
                    defaultValue={formData.otherPolicy}
                    {...register("otherPolicy")}
                  >
                    <option value="">Select</option>
                    <option value="otherPolicy 1">otherPolicy 1</option>
                    <option value="otherPolicy 2">otherPolicy 2</option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.otherPolicy?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Cancellation cancellationText
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <input
                    name="cancellationText"
                    className="form-select"
                    defaultValue={formData.cancellationText}
                    placeholder="cancellationText"
                    {...register("cancellationText")}
                  ></input>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.cancellationText?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <h4 className="mt-3">Payment Details</h4>
        <hr />

        <div>
          <div className="row">
            <div className="offset-lg-3 col-lg-6 card border py-2">
              <div className="d-flex justify-content-between">
                <h4>Package Net Price :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Default Mark Up% :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Package Price (Default Markup) :</h4>
                <h4>12000 BDT</h4>
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Current Markup :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Package Sales Price (Web) :</h4>
                <h4>12000 BDT</h4>
              </div>

              <div className="d-flex justify-content-between">
                <h4>Discount in Web :</h4>
                <input type="text" />
              </div>

              <hr />

              <div className="d-flex justify-content-between">
                <h4>Discounted Package Sales Price (Web) :</h4>
                <h4>12000 BDT</h4>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                <Button variant="secondary" onClick={prevStep}>
                  Previous
                </Button>

                <Button variant="primary" type="submit">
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
