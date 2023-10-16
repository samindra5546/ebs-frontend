import React, { useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import tourBackEnd from "../../tour-api/tourAxiosInstance";
import { useTourQuery } from "../../tour-api/tourQueryClient";

const StepFour = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const [calcValue, setCalValue] = useState({
    netPrice: 0,
    salePrice: 0,
    discountPrice: 0
  })

  console.log("🚀 ~ file: StepFour.jsx:23 ~ calcValue:", calcValue)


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
    // setFormData({ ...formData, ...data });

    console.log("step 4 data: ", data);

    setFormData((prev) => ({ ...prev, StepFour: data }));

    console.log("st-------------4", formData);

    // const { stepOne, stepTwo, stepThree, stepFour } = formData;

    console.log("st-------------Allllllll----", formData);

    let obj = {};
    // step 1
    obj.packageCode = formData.packageCode;
    obj.imageList = formData.imageList;
    obj.packageName = formData.packageName;
    obj.locationId = parseInt(formData.locationId);
    obj.tourDirection = formData.tourDirection;
    obj.countryId = formData.countryId;
    obj.cityId = formData.cityId;
    // missing
    // obj.packageCategory = formData.packageCategory;
    // obj.packageTag = formData.packageTag;
    // obj.suitableFor = "FRIENDS";
    obj.suitableFor = formData.suitableFor;
    // obj.travelMode = "WITH_FLIGHT";
    obj.travelMode = formData.travelMode;
    // obj.packageMode = "NIGHT_STAY";
    obj.packageMode = formData.packageMode;
    // obj.noOfNights = 0;
    obj.noOfNights = parseInt(formData.noOfNights);
    // obj.noOfDays = 0;
    obj.noOfDays = parseInt(formData.noOfDays);
    // obj.packageStartDate = "2023-09-27";
    obj.packageStartDate = formData.packageStartDate;
    // obj.packageEndDate = "2023-10-27";
    obj.packageEndDate = formData.packageEndDate;
    // missing
    // obj.selectionOfDays = formData.selectionOfDays;
    obj.salesChannel = 0;
    // obj.salesChannel = formData.salesChannel;
    // obj.packageBookingSteps = "formData.packageBookingSteps"; // packageBookingMethod
    obj.packageBookingSteps = formData.packageBookingSteps; // packageBookingMethod
    // obj.isHajjUmrahPackage = true;
    obj.isHajjUmrahPackage = formData.isHajjUmrahPackage;
    // missing
    // obj.status = formData.status;

    // step 2
    // obj.packageOverview = "formData.packageOverview";
    obj.packageOverview = formData.packageOverview;
    // obj.inclusion = "formData.inclusion";
    obj.inclusion = formData.inclusion;
    // obj.exclusion = "formData.exclusion";
    obj.exclusion = formData.exclusion;
    // obj.travelTips = "formData.travelTips";
    obj.travelTips = formData.travelTips;
    // obj.additionalInformation = "formData.additionalInformation"; // additionalNote
    obj.additionalInformation = formData.additionalInformation; // additionalNote
    // obj.disclaimer = "formData.disclaimer";
    obj.disclaimer = formData.disclaimer;
    // obj.adultMin = 0;
    obj.adultMin = parseInt(formData.adultMin);
    // obj.adultMax = 0;
    obj.adultMax = parseInt(formData.adultMax);
    // obj.childMin = 0;
    obj.childMin = parseInt(formData.childMin);
    // obj.childMax = 0;
    obj.childMax = parseInt(formData.childMax);
    // obj.infantMin = 0;
    obj.infantMin = parseInt(formData.infantMin);
    // obj.infantMax = 0;
    obj.infantMax = parseInt(formData.infantMax);
    // missing
    // obj.suitableCustomerNumber = formData.suitableCustomerNumber;

    // step 3     // itinerary

    // step 4
    // obj.refundPolicyId = 2;
    obj.refundPolicyId = data.refundPolicyId;
    // missing
    // obj.childPolicy = "formData.childPolicy";
    // obj.otherPolicy = "formData.otherPolicy";
    obj.otherPolicy = data.otherPolicy;
    // obj.cancellationText = "formData.cancellationText";
    obj.cancellationText = data.cancellationText;

    // don't know
    obj.activityDuration = 0;
    // obj.activityDuration = formData.activityDuration;
    obj.netPrice = 0;
    // obj.netPrice = formData.netPrice;
    obj.currentMarkUp = 0;
    // obj.currentMarkUp = formData.currentMarkUp;
    obj.isGeneralDiscountApplicable = true;
    // obj.isGeneralDiscountApplicable = formData.isGeneralDiscountApplicable;
    obj.generalDiscountPercentage = 0;
    // obj.generalDiscountPercentage = formData.generalDiscountPercentage;
    obj.facilityAtOnce = "formData.facilityAtOnce";
    // obj.facilityAtOnce = formData.facilityAtOnce;
    obj.brochurePath = "formData.brochurePath";
    // obj.brochurePath = formData.brochurePath;
    obj.noOfPeopleForDisplay = "formData.noOfPeopleForDisplay";
    // obj.noOfPeopleForDisplay = formData.noOfPeopleForDisplay;

    console.log("-------obj------", obj);

    function convertJsonToFormData(data) {
      const { imageList, ...rest } = data;
      let formDataTest = new FormData();

      for (let key in rest) {
        if (rest.hasOwnProperty(key)) {
          formDataTest.append(key, rest[key]);
        }
      }

      [imageList].forEach((item) => {
        formDataTest.append("files", item);
      });

      return formDataTest;
    }

    const formDataHello = convertJsonToFormData(obj);
    // const formDataHello = convertJsonToFormData(JSON.parse(str));

    console.log("formDataHello---------", formDataHello);

    tourBackEnd
      .post("http://192.168.168.60:8089/api/v1/tourPackages", formDataHello)
      .then(function (response) {
        console.log(response);
      })
      .catch(function (error) {
        console.log(error);
      });

    // nextStep();
  };

  const {
    isSuccess: isSuccessRefundPolicyList,
    isLoading: isLoadingRefundPolicyList,
    isError: isErrorRefundPolicyList,
    error: errorRefundPolicyList,
    data: dataRefundPolicyList,
  } = useTourQuery("refund_policies", `/refundPolicies?page=1&size=500`);

  // useQuery(["refund_policies"], async () => {
  //   const { data } = await tourBackEnd.get(
  //     "http://192.168.168.60:8089/api/v1/refundPolicies?page=1&size=500",
  //   );
  //   return data.content;
  // });

  const {
    isSuccess: isSuccessGeneralPolicy,
    isLoading: isLoadingGeneralPolicy,
    isError: isErrorGeneralPolicy,
    error: errorGeneralPolicy,
    data: dataGeneralPolicy,
  } = useTourQuery("general_policy", `/generalPolicies`);

  // useQuery(["general_policy"], async () => {
  //   const { data } = await tourBackEnd.get(
  //     "http://192.168.168.60:8089/api/v1/generalPolicies",
  //   );
  //   return data;
  // });

  console.log("dataGeneralPolicy", dataGeneralPolicy);

  // function calculate() {
  //   var netPrice = document.getElementById("netPrice").value;
  //   // var defaultMarkupPer = document.getElementById("defaultMarkupPer").value;
  //   var defaultMarkupPer =
  //     document.getElementById("defaultMarkupPer").innerText;
  //   var priceDefaultMarkup = (document.getElementById(
  //     "priceDefaultMarkup",
  //   ).innerText =
  //     (parseInt(defaultMarkupPer) / 100) * parseInt(netPrice) +
  //     parseInt(netPrice));

  //   console.log("Package Price (Default Markup) :", priceDefaultMarkup);

  //   var currentMarkupPer = document.getElementById("currentMarkupPer").value;

  //   console.log("currentMarkupPer", currentMarkupPer);

  //   var packageSalesPriceWeb = (document.getElementById(
  //     "packageSalesPriceWeb",
  //   ).innerText =
  //     (parseInt(currentMarkupPer) / 100) * parseInt(netPrice) +
  //     parseInt(netPrice));

  //   console.log("Package Sales Price (Web) :", packageSalesPriceWeb);

  //   var discountWeb = document.getElementById("discountWeb").value;

  //   console.log("discountWeb", discountWeb);

  //   var discountedPriceWeb = (document.getElementById(
  //     "discountedPriceWeb",
  //   ).innerText =
  //     parseInt(priceDefaultMarkup) +
  //     parseInt(packageSalesPriceWeb) -
  //     parseInt(discountWeb));

  //   console.log("discountedPriceWeb", discountedPriceWeb);
  // }
  const netVal = watch("netPrice")
  const currentMarkup = watch("currentMarkup")
  const discount = watch("discount")

  const calculate = () => {
    const net = Number(netVal)
    const current = Number(currentMarkup)
    const dis = Number(discount)

    console.log({net, current, dis});
    
    const _net = net ? net + net * 0.15 : 0
    const _current = current ? net + net * current / 100 : 0

    setCalValue({
      netPrice: _net,
      salePrice:  _current,
      discountPrice: dis && current ? _current - _current * dis / 100 : dis && !current ? _net - _net * dis / 100 : _net 
    })
  }

  useEffect(() => {
    calculate()
  }, [netVal, currentMarkup, discount])

  //   if(net) {
  //     setCalValue(prevState => ({...prevState, netPrice: net + (net * 0.15)}))
  //   }
    
  //   if(current) {
  //     setCalValue(prevState => ({...prevState, salePrice: net + (net * current / 100)}))
  //   }
    
  //   if(dis) {
  //     if(current) {
  //       setCalValue(prevState => ({...prevState, discountPrice: prevState.salePrice - (prevState.salePrice * dis / 100)}))
  //     } else {
  //       setCalValue(prevState => ({...prevState, discountPrice: prevState.netPrice - (prevState.netPrice * dis / 100)}))
  //     }
  //   }
  // }

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Refund Policy
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="refundPolicyId"
                    className="form-select"
                    // defaultValue={formData.refundPolicyId}
                    {...register("refundPolicyId")}
                  >
                    <option value="1">--Select--</option>
                    {dataRefundPolicyList?.content?.map(
                      (refundPolicy, index) => {
                        return (
                          <option key={index} value={refundPolicy.id}>
                            {refundPolicy.name}
                          </option>
                        );
                      },
                    )}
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
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select
                    name="childPolicyId"
                    className="form-select"
                    // defaultValue={formData.childPolicyId}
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
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <input
                    name="otherPolicy"
                    className="form-control"
                    // defaultValue={formData.otherPolicy}
                    {...register("otherPolicy")}
                  />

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
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <textarea
                    rows={3}
                    name="cancellationText"
                    className="form-control"
                    style={{height: "unset !important", minHeight: "auto"}}
                    // defaultValue={formData.cancellationText}
                    placeholder="cancellationText"
                    {...register("cancellationText")}
                  ></textarea>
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
            <div className="offset-lg-6 col-lg-6 card border py-2">
              <div className="row">
                <h4 className="col-6">Package Net Price :</h4>
                <div className="col-6">
                <input {...register("netPrice")} type="text" id="netPrice" className="form-control text-end" />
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
                  <span id="defaultMarkupPer">
                   {dataGeneralPolicy?.defaultMarkup}
                  </span>{" "}
                  %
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
                <input {...register("currentMarkup")} defaultValue={formData.currentMarkup} className="text-end form-control" type="text" id="currentMarkupPer" />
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
                  <input {...register("discount")} defaultValue={formData.discount} type="text" id="discountWeb" className="text-end form-control" />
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

export default StepFour
