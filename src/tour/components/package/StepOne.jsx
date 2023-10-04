import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import Select from "react-select";
import JoditEditor from "jodit-react";
import axios from "axios";
import PackageImageTable from "./PackageImageTable";
import tourBackEnd from "../../tour-api/tourAxiosInstance";

const StepOne = ({ nextStep, formData, setFormData }) => {
  const [organizationId, setOrganizationId] = useState("");
  const [overviewEditorData, setOverviewEditorData] = useState("");
  // const [checked, setChecked] = useState(false);

  const {
    isSuccess: isSuccessTourDirectionList,
    isLoading: isLoadingTourDirectionList,
    isError: isErrorTourDirectionList,
    error: errorTourDirectionList,
    data: dataTourDirectionList,
  } = useQuery(["tour_direction_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/tourDirections",
    );
    return data;
  });

  const {
    isSuccess: isSuccessCountryList,
    isLoading: isLoadingCountryList,
    isError: isErrorCountryList,
    error: errorCountryList,
    data: dataCountryList,
  } = useQuery(["country_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourCountries",
    );
    return data;
  });

  const {
    isSuccess: isSuccessPackageCategoryList,
    isLoading: isLoadingPackageCategoryList,
    isError: isErrorPackageCategoryList,
    error: errorPackageCategoryList,
    data: dataPackageCategoryList,
  } = useQuery(["package_category_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/packageCategories",
    );
    return data;
  });

  const {
    isSuccess: isSuccessPackageTagList,
    isLoading: isLoadingPackageTagList,
    isError: isErrorPackageTagList,
    error: errorPackageTagList,
    data: dataPackageTagList,
  } = useQuery(["package_tag_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/packageTags?PageNumber=1&PageSize=500",
    );
    return data.content;
  });

  console.log("dataPackageTagList", dataPackageTagList);

  const optionsPackageTag = [];

  for (let i = 0; i < dataPackageTagList?.length; i++) {
    optionsPackageTag.push({
      value: dataPackageTagList[i].id,
      label: dataPackageTagList[i].tagName,
    });
  }

  const {
    isSuccess: isSuccessTourDayList,
    isLoading: isLoadingTourDayList,
    isError: isErrorTourDayList,
    error: errorTourDayList,
    data: dataTourDayList,
  } = useQuery(["tour_days_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/tourDays",
    );
    return data;
  });

  const optionsTourDay = [];

  for (let i = 0; i < dataTourDayList?.length; i++) {
    optionsTourDay.push({
      value: dataTourDayList[i].value,
      label: dataTourDayList[i].name,
    });
  }

  const {
    isSuccess: isSuccessSuitableForList,
    isLoading: isLoadingSuitableForList,
    isError: isErrorSuitableForList,
    error: errorSuitableForList,
    data: dataSuitableForList,
  } = useQuery(["suitable_for_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/suitableFor",
    );
    return data;
  });

  const {
    isSuccess: isSuccessTravelModeList,
    isLoading: isLoadingTravelModeList,
    isError: isErrorTravelModeList,
    error: errorTravelModeList,
    data: dataTravelModeList,
  } = useQuery(["travel_mode_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/travelModes",
    );
    return data;
  });

  const {
    isSuccess: isSuccessPackageModeList,
    isLoading: isLoadingPackageModeList,
    isError: isErrorPackageModeList,
    error: errorPackageModeList,
    data: dataPackageModeList,
  } = useQuery(["package_mode_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/packageModes",
    );
    return data;
  });

  const {
    isSuccess: isSuccessSalesChannelList,
    isLoading: isLoadingSalesChannelList,
    isError: isErrorSalesChannelList,
    error: errorSalesChannelList,
    data: dataSalesChannelList,
  } = useQuery(["sales_channel_list"], async () => {
    const { data } = await tourBackEnd.get(
      "http://192.168.168.169:8089/api/v1/tourPackages/salesChannels",
    );
    return data;
  });

  //organization create schema
  const org_schema = yup
    .object({
      // packageName: yup
      //   .string()
      //   .trim()
      //   .required("Package Name required")
      //   .max(200, "Package Name should be less than 200 characters"),
      // packageCode: yup.string().trim().required("Package Code required"),
      // locationId: yup.string().trim().required("Location Tour For required"),
      // tourDirection: yup.string().trim().required("Tour Direction required"),
      // countryId: yup.string().trim().required("Country required"),
      // cityId: yup.string().trim().required("City required"),
      // packageCategory: yup.string().trim().required("packageCategory required"),
      // packageMode: yup.string().trim().required("packageMode required"),
      // packageTag: yup.string().trim().required("packageTag required"),
      // suitableFor: yup.string().trim().required("suitableFor required"),
      // travelMode: yup.string().trim().required("Travel Mode required"),
      // noOfDaysAndNights: yup
      //   .string()
      //   .trim()
      //   .required("No Of Days And Nights required"),
      // startFrom: yup.string().trim().required("From required"),
      // startTo: yup.string().trim().required("To required"),
      // selectionOfDays: yup
      //   .string()
      //   .trim()
      //   .required("Selection Of Days required"),
      // Overview: yup.string().trim().required("Overview required"),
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
    control,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
    defaultValues: { formData },
  });

  const onSubmit = (data) => {
    setFormData({ ...formData, ...data, overview: overviewEditorData });

    console.log("formData.overview", formData.overview);
    console.log("formData", formData);
    console.log("overviewEditorData", overviewEditorData);
    // console.log("data", data);
    nextStep();
  };

  const [countryId, setCountryId] = useState("");
  const [city, setCity] = useState([]);

  const handleCountry = (event) => {
    setCountryId(event.target.value);
  };

  // const {
  //   isSuccess: isSuccessCityList,
  //   isLoading: isLoadingCityList,
  //   isError: isErrorCityList,
  //   error: errorCityList,
  //   data: dataCityList,
  // } = useQuery(["city_list"], async () => {
  //   const { data } = await tourBackEnd.get(
  //     `http://192.168.168.169:8089/api/v1/tourCities/${countryId}`,
  //   );
  //   return data;
  // });

  // useEffect(() => {
  //   const getCities = async () => {
  //     const resCities = await fetch(
  //       `http://192.168.168.169:8089/api/v1/tourCities/${countryId}`,
  //     );
  //     const resCt = await resCities.json();
  //     console.log("resCt", resCt);
  //     setCity(await resCt);
  //   };
  //   if (countryId) {
  //     getCities();
  //   }
  // }, [countryId]);

  const {
    isSuccess: isSuccessCityList,
    isLoading: isLoadingCityList,
    isError: isErrorCityList,
    error: errorCityList,
    data: dataCityList,
    refetch: refetchCityList,
  } = useQuery(
    ["city_list", countryId],
    async () => {
      const { data } = await tourBackEnd.get(
        `http://192.168.168.169:8089/api/v1/tourCities/${countryId}`,
      );
      return data;
    },
    { enabled: false },
  );

  return (
    <div>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <h3>Package Details</h3>
            <hr />
            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Code
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Tour Code"
                      defaultValue={formData.packageCode}
                      {...register("packageCode")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageCode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Name
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Package Name"
                      defaultValue={formData.packageName}
                      {...register("packageName")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageName?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Location/Tour for
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      {...register("locationId")}
                      defaultValue={formData.locationId}
                      className="form-select"
                    >
                      <option value="10">Cox</option>
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.locationId?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Tour Direction
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="tourDirection"
                      className="form-select"
                      {...register("tourDirection")}
                      defaultValue={formData.tourDirection}
                    >
                      <option value="">--Select--</option>
                      {dataTourDirectionList?.map((tourDirection, index) => {
                        return (
                          <option key={index} value={tourDirection.name}>
                            {tourDirection.value}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.tourDirection?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Country
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      {...register("countryId")}
                      className="form-select"
                      onChange={(e) => {
                        handleCountry(e);
                        if (countryId) {
                          refetchCityList();
                        }
                      }}
                    >
                      <option value="">--Select--</option>
                      {dataCountryList?.map((country, index) => {
                        return (
                          <option key={index} value={country.id}>
                            {country.name}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.countryId?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    City
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select {...register("cityId")} className="form-select">
                      <option value="">--Select--</option>
                      {dataCityList?.map((c, index) => (
                        <option key={index} value={c.id}>
                          {c.cityName}
                        </option>
                      ))}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.cityId?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Category
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="packageCategory"
                      className="form-select"
                      {...register("packageCategory")}
                    >
                      <option value="">--Select--</option>
                      {dataPackageCategoryList?.map(
                        (packageCategory, index) => {
                          return (
                            <option key={index} value={packageCategory.id}>
                              {packageCategory.categoryName}
                            </option>
                          );
                        },
                      )}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageCategory?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Tag
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <Select
                      defaultValue={formData.packageCode}
                      {...register("packageTag")}
                      isMulti
                      options={[
                        { value: "chocolate", label: "Chocolate" },
                        { value: "strawberry", label: "Strawberry" },
                        { value: "vanilla", label: "Vanilla" },
                      ]}
                      className="basic-multi-select"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageTag?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Suitable For
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="suitableFor"
                      className="form-select"
                      defaultValue={formData.suitableFor}
                      {...register("suitableFor")}
                    >
                      <option value="">--Select--</option>
                      {dataSuitableForList?.map((suitableFor, index) => {
                        return (
                          <option key={index} value={suitableFor.name}>
                            {suitableFor.value}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.suitableFor?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Travel Mode
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="travelMode"
                      className="form-select"
                      defaultValue={formData.travelMode}
                      {...register("travelMode")}
                    >
                      <option value="">--Select--</option>
                      {dataTravelModeList?.map((travelMode, index) => {
                        return (
                          <option key={index} value={travelMode.name}>
                            {travelMode.value}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.travelMode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3>Validity Period</h3>
            <hr />

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Mode
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="packageMode"
                      className="form-select"
                      defaultValue={formData.packageMode}
                      {...register("packageMode")}
                    >
                      <option value="">--Select--</option>
                      {dataPackageModeList?.map((packageMode, index) => {
                        return (
                          <option key={index} value={packageMode.name}>
                            {packageMode.value}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageMode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-3">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    No. of Nights
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="number"
                      className="form-control"
                      defaultValue={formData.noOfNights}
                      {...register("noOfNights")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.noOfNights?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-3">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    No. of Days
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="number"
                      className="form-control"
                      defaultValue={formData.noOfDays}
                      {...register("noOfDays")}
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

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Start from & to
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="d-flex justify-content-between">
                    <div className="col-lg-5">
                      <input
                        type="date"
                        className="form-control"
                        defaultValue={formData.packageStartDate}
                        {...register("packageStartDate")}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.packageStartDate?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-lg-5">
                      <input
                        type="date"
                        className="form-control"
                        defaultValue={formData.packageEndDate}
                        {...register("packageEndDate")}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.packageEndDate?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Selection of Days
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <Select
                      defaultValue={formData.selectionOfDays}
                      {...register("selectionOfDays")}
                      isMulti
                      options={optionsTourDay}
                      className="basic-multi-select"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.selectionOfDays?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Sales Channel
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      name="salesChannel"
                      className="form-select"
                      defaultValue={formData.salesChannel}
                      {...register("salesChannel")}
                    >
                      <option value="">--Select--</option>
                      {dataSalesChannelList?.map((salesChannel, index) => {
                        return (
                          <option key={index} value={salesChannel.name}>
                            {salesChannel.value}
                          </option>
                        );
                      })}
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.salesChannel?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-3">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Package Booking Method
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <input
                      {...register("packageBookingSteps")}
                      className="mt-2"
                      type="radio"
                      name="packageBookingSteps"
                      value="Send Inquiry"
                    />
                    <label className="ms-2 me-3">Send Inquiry</label>

                    <input
                      {...register("packageBookingSteps")}
                      className="mt-2"
                      type="radio"
                      name="packageBookingSteps"
                      value="Booking"
                    />
                    <label className="ms-2">Booking</label>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageBookingSteps?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-2">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Is Hajj/Umrah
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12 form-check form-switch">
                    <input
                      // defaultValue={formData.isHajjUmrahPackage}
                      {...register("isHajjUmrahPackage")}
                      style={{ marginLeft: "-20px" }}
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.isHajjUmrahPackage?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-1">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Status
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12 form-check form-switch">
                    <input
                      style={{ marginLeft: "-20px" }}
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.status?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div>
              <PackageImageTable
                control={control}
                setValue={setValue}
                watch={watch}
                pointsOfInterestContents={{}}
              />
            </div>
          </div>
        </div>

        {/* <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={orgLoading}
                >
                  {orgLoading ? `Saving...` : "Continue"}
                </button>
              </div>
            </div>
          </div>
        </div> */}

        <button type="submit" className="btn btn-secondary float-end px-5">
          Continue
        </button>
      </form>
    </div>
  );
};

export default StepOne;
