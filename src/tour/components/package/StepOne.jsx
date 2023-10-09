import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import Select from "react-select";
import PackageImageTable from "./PackageImageTable";
import { useTourQuery } from "../../tour-api/tourQueryClient";
import { useDropzone } from "react-dropzone";
import PackageTourImageDropzone from "./PackageTourImageDropzone";

const StepOne = ({ nextStep, formData, setFormData }) => {
  //package create schema
  const packageStepOneSchema = yup
    .object({
      packageCode: yup
        .string()
        .trim()
        .required("Package Code required")
        .min(5, "Package Code should be at least 5 characters"),
      packageName: yup
        .string()
        .trim()
        .required("Package Name required")
        .max(200, "Package Name should be less than 200 characters"),
      locationId: yup.string().trim().required("Location Tour For required"),
      tourDirection: yup.string().trim().required("Tour Direction required"),
      // countryId: yup.string().trim().required("Country required"),
      // cityId: yup.string().trim().required("City required"),
      packageCategory: yup.string().trim().required("packageCategory required"),
      // packageTag: yup.string().trim().required("packageTag required"),
      suitableFor: yup.string().trim().required("suitableFor required"),
      travelMode: yup.string().trim().required("Travel Mode required"),
      packageMode: yup.string().trim().required("packageMode required"),
      noOfNights: yup
        .string()
        .min(0, "Minimum value should be 0 Nights ")
        .trim()
        .required("No Of  Nights required"),
      noOfDays: yup
        .number()
        .min(0, "Minimum value should be 0 Days ")
        .required("No Of Days required"),
      // packageStartDate: yup.string().trim().required("Start date required"),
      // packageEndDate: yup.string().trim().required("End date required"),

      // selectionOfDays: yup
      //   .string()
      //   .trim()
      //   .required("Selection Of Days required"),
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
    getValues,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(packageStepOneSchema),
    defaultValues: formData,
  });

  const [countryId, setCountryId] = useState(null);

  console.log("eRRR", errors);

  const {
    isSuccess: isSuccessTourDirectionList,
    isLoading: isLoadingTourDirectionList,
    isError: isErrorTourDirectionList,
    error: errorTourDirectionList,
    data: dataTourDirectionList,
  } = useTourQuery("tour_direction_list", `/tourPackages/tourDirections`);

  const {
    isSuccess: isSuccessCityList,
    isLoading: isLoadingCityList,
    isError: isErrorCityList,
    error: errorCityList,
    refetch: refetchCityList,
    data: dataCityList,
  } = useTourQuery("city_list", `/tourCities/${countryId ?? 1}`, {
    enabled: false,
  });

  const {
    isSuccess: isSuccessCountryList,
    isLoading: isLoadingCountryList,
    isError: isErrorCountryList,
    error: errorCountryList,
    data: dataCountryList,
  } = useTourQuery("country_list", `/tourCountries`);

  const {
    isSuccess: isSuccessPackageCategoryList,
    isLoading: isLoadingPackageCategoryList,
    isError: isErrorPackageCategoryList,
    error: errorPackageCategoryList,
    data: dataPackageCategoryList,
  } = useTourQuery("package_category_list", `/packageCategories`);

  const {
    isSuccess: isSuccessPackageTagList,
    isLoading: isLoadingPackageTagList,
    isError: isErrorPackageTagList,
    error: errorPackageTagList,
    data: dataPackageTagList,
  } = useTourQuery(
    "package_tag_list",
    `/packageTags?PageNumber=1&PageSize=500`,
  );

  const {
    isSuccess: isSuccessTourDayList,
    isLoading: isLoadingTourDayList,
    isError: isErrorTourDayList,
    error: errorTourDayList,
    data: dataTourDayList,
  } = useTourQuery("tour_days_list", `/tourPackages/tourDays`);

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
  } = useTourQuery("suitable_for_list", `/tourPackages/suitableFor`);

  const {
    isSuccess: isSuccessTravelModeList,
    isLoading: isLoadingTravelModeList,
    isError: isErrorTravelModeList,
    error: errorTravelModeList,
    data: dataTravelModeList,
  } = useTourQuery("travel_mode_list", `/tourPackages/travelModes`);

  const {
    isSuccess: isSuccessPackageModeList,
    isLoading: isLoadingPackageModeList,
    isError: isErrorPackageModeList,
    error: errorPackageModeList,
    data: dataPackageModeList,
  } = useTourQuery("package_mode_list", `/tourPackages/packageModes`);

  const {
    isSuccess: isSuccessSalesChannelList,
    isLoading: isLoadingSalesChannelList,
    isError: isErrorSalesChannelList,
    error: errorSalesChannelList,
    data: dataSalesChannelList,
  } = useTourQuery("sales_channel_list", `/tourPackages/salesChannels`);

  const {
    isSuccess: isSuccessLocationList,
    isLoading: isLoadingLocationList,
    isError: isErrorLocationList,
    error: errorLocationList,
    data: dataLocationList,
  } = useTourQuery("location_list", `/locations?pageNumber=1&pageSize=500`);

  console.log(watch("countryId"));

  const onSubmit = (data) => {
    console.log({ data });
    setFormData((prev) => ({ ...prev, stepOne: data }));

    console.log("st-------------1", formData);
    nextStep();
  };

  const onDrop = useCallback((acceptedFiles) => {
    // Do something with the files
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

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
                      <option value="">--Select--</option>
                      {dataLocationList?.content?.map((location, index) => {
                        return (
                          <option key={index} value={location.id}>
                            {location.locationName}
                          </option>
                        );
                      })}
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
                    <span className="text-danger ps-1"></span>
                  </label>
                  <div className="col-lg-12">
                    <select
                      {...register("countryId")}
                      className="form-select"
                      onChange={(e) => {
                        setCountryId(e?.target?.value);
                        refetchCityList();
                        console.log(getValues());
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
                    <span className="text-danger ps-1"></span>
                  </label>
                  <div className="col-lg-12">
                    <select {...register("cityId")} className="form-select">
                      <option value="">--Select--</option>
                      {dataCityList?.map((city, index) => (
                        <option key={index} value={city.id}>
                          {city.cityName}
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
                    <Controller
                      control={control}
                      name={"packageTag"}
                      render={({
                        field: { onChange, value },
                        formState: { errors },
                      }) => (
                        <>
                          <Select
                            isMulti
                            onChange={onChange}
                            options={dataPackageTagList?.content.map(
                              (item) => ({
                                id: item?.id,
                                value: item?.id,
                                label: item?.tagName,
                              }),
                            )}
                            className="basic-multi-select"
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.packageTag?.message}
                            </p>
                          )}
                        </>
                      )}
                    />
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
                      min={0}
                      className="form-control"
                      defaultValue={formData.noOfNights}
                      {...register("noOfNights", {
                        onChange: (e) => {
                          if (parseInt(e?.target?.value) < 0) {
                            setValue("noOfNights", 0);
                          }
                          setValue("noOfDays", parseInt(e?.target?.value) + 1);
                        },
                      })}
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
                      {...register("noOfDays", {
                        onChange: (e) => {
                          if (parseInt(e?.target?.value) < 0) {
                            setValue("noOfDays", 0);
                          }
                        },
                      })}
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
                    Start
                    <span className="text-danger ps-1"></span>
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
                packageContent={{}}
              />
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Brochure Upload
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div
                    className="col-lg-12"
                    style={{
                      aspectRatio: "350/150",
                      width: "350px",
                      maxHeight: 200,
                    }}
                  >
                    <PackageTourImageDropzone
                      control={control}
                      lengthInfo={"(Width: 240px X Height: 88px)"}
                      aspectRatioInfo={"350/150"}
                      widthInfo={"350px"}
                      registerName={`brochure`}
                      setValue={setValue}
                    />
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-12 col-form-label">
                    Video Link
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Video Link"
                      defaultValue={formData.packageCode}
                      {...register("videoLink")}
                    />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.videoLink?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-secondary float-end px-5">
          Continue
        </button>
      </form>
    </div>
  );
};

export default StepOne;
