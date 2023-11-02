import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useConfigurationContext } from "../../../../context/ConfigurationProvider";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { imageDimensionChecker } from "../../../helpers/utilities";
import useUrlPagination from "../../../hooks/useUrlPagination";
import ImageDropzone from "../../Common/ImageDropzone";
import CustomLoader from "../../SharedLayouts/CustomLoader";
import PageTitle from "../../SharedLayouts/PageTitle";
import HeroBannerTable from "./HeroBannerTable";

const HeroBanner = () => {
  const inputFormRef = useRef(null);
  const [heroBannerId, setHeroBannerId] = useState("");
  const [heroBannerSingleData, setHeroBannerSingleData] = useState({});
  const { page, size } = useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const HeroBannerImageUrlWidthForWeb =
    ImageConfiguration?.HeroBannerImageUrlWidthForWeb;
  const HeroBannerImageUrlHeightForWeb =
    ImageConfiguration?.HeroBannerImageUrlHeightForWeb;
  const HeroBannerAdsUrlWidth = ImageConfiguration?.HeroBannerAdsUrlWidth;
  const HeroBannerAdsUrlHeight = ImageConfiguration?.HeroBannerAdsUrlHeight;

  // get all platform types
  const { data: { data: platformTypes = [] } = {} } = useQuery([
    "api/CommonDropdown/DropdownForPlatformTypes",
  ]);

  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);

  //getting all hero Banners
  const {
    data: heroBannerData = {},
    isLoading: heroBannerDataLoading,
    refetch,
  } = useQuery(["/api/HeroBanner/GetAll"]);

  //POST Add Banner
  const { isLoading: addHeroBannerLoading, mutate: addHeroBannerMutate } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post("/api/HeroBanner/Add", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  //update  Banner
  const { isLoading: heroBannerUpdateLoading, mutate: heroBannerUpdateMutate } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/HeroBanner/Update", payload)),
      {
        onSuccess: () => {
          setHeroBannerId("");
          refetch();
          reset();
        },
      },
    );

  //hero banner create schema
  const heroBannerSchema = yup
    .object({
      headerText: yup
        .string()
        .matches(
          /^[a-zA-Z\s]+$/,
          "Header Title must contain only letters and spaces",
        )
        .required("This field is required"),
      subText: yup.string().trim().required("This field is required"),
      platformTypes: yup
        .mixed()
        .oneOf(platformTypesData ?? [], "Choose a platform type")
        .required(),
      image: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value) => {
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          `Image should be width ${HeroBannerImageUrlWidthForWeb}px and height ${HeroBannerImageUrlHeightForWeb}px`,
          async (value) =>
            await imageDimensionChecker(
              HeroBannerImageUrlWidthForWeb,
              HeroBannerImageUrlHeightForWeb,
              value,
            ),
        )
        .required("Image is required"),
      homeAdsImage: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value) => {
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          `Image should be width ${HeroBannerAdsUrlWidth}px and height ${HeroBannerAdsUrlHeight}px`,
          async (value) =>
            await imageDimensionChecker(
              HeroBannerAdsUrlWidth,
              HeroBannerAdsUrlHeight,
              value,
            ),
        )
        .required("Image is required"),
    })
    .required();

  //hero banner update schema
  const heroBannerUpdateSchema = yup
    .object({
      headerText: yup
        .string()
        .matches(
          /^[a-zA-Z\s]+$/,
          "Header Title must contain only letters and spaces",
        )
        .required("This field is required"),
      subText: yup.string().trim().required("This field is required"),
      image: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              `Image should be width ${HeroBannerImageUrlWidthForWeb}px and height ${HeroBannerImageUrlHeightForWeb}px`,
              async (value) =>
                await imageDimensionChecker(
                  HeroBannerImageUrlWidthForWeb,
                  HeroBannerImageUrlHeightForWeb,
                  value,
                ),
            )
            .required("Image is required");
        } else {
          return yup.string().notRequired();
        }
      }),
      homeAdsImage: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              `Image should be width ${HeroBannerAdsUrlWidth}px and height ${HeroBannerAdsUrlHeight}px`,
              async (value) =>
                await imageDimensionChecker(
                  HeroBannerAdsUrlWidth,
                  HeroBannerAdsUrlHeight,
                  value,
                ),
            )
            .required("Image is required");
        } else {
          return yup.string().notRequired();
        }
      }),
    })
    .required();

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    // watch,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(
      heroBannerId ? heroBannerUpdateSchema : heroBannerSchema,
    ),
    defaultValues: {
      imageUrl: undefined,
    },
  });

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append("headerText", data.headerText);
    formData.append("subText", data.subText);
    formData.append("isActive", data.isActive);
    formData.append("platformTypes", data.platformTypes);

    if (typeof data.image === "object") {
      formData.append("image", data.image);
    } else {
      formData.append("image", null);
    }
    if (typeof data.homeAdsImage === "object") {
      formData.append("homeAdsImage", data.homeAdsImage);
    } else {
      formData.append("homeAdsImage", null);
    }

    if (!heroBannerId) {
      // top banner add mutation
      addHeroBannerMutate(formData);
    } else {
      formData.append("id", heroBannerId);
      // top banner update mutation
      heroBannerUpdateMutate(formData);
    }
  };

  const setFormValues = (data) => {
    setValue("headerText", data?.headerText);
    setValue("subText", data?.subText);
    setValue("isActive", data?.isActive);
    setValue("image", data?.imageUrl);
    setValue("homeAdsImage", data?.homeAdsUrl);
    setValue("platformTypes", data.platformTypes);

    setFocus("headerText");
  };

  const heroBannerUpdateHandler = (data) => {
    clearErrors();
    setHeroBannerId(data?.id);
    setHeroBannerSingleData(data);
    setFormValues(data);

    setFocus("headerText");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Hero Banner"
        motherMenu="Configuration"
        pageContent="Hero Banner"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {heroBannerId ? "Update" : "Create"} Hero Banner
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      {/* header text  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-banner-name"
                        >
                          Header Text
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-banner-name"
                            name="val-banner-name"
                            placeholder="Type header sub text"
                            {...register("headerText")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.headerText?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Header Sub text   */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-action-url"
                        >
                          Header Sub Text
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-action-url"
                            name="val-action-url"
                            placeholder="Enter header sub text"
                            {...register("subText")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.subText?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-currency"
                        >
                          Platform Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-currency"
                            name="val-from-currency"
                            disabled={!!heroBannerId}
                            {...register("platformTypes")}
                          >
                            <option hidden>Please select platform type</option>
                            {platformTypes?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformTypes?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* supplier Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isActive"
                              role="switch"
                              className="form-check-input"
                              type="checkbox"
                              defaultChecked={true}
                              {...register("isActive")}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label"
                            >
                              Is Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* form actions */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!heroBannerId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addHeroBannerLoading}
                            >
                              {addHeroBannerLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={heroBannerUpdateLoading}
                            >
                              {heroBannerUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {heroBannerId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(heroBannerSingleData);
                              }}
                              className="btn btn-info"
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setHeroBannerId("");
                            }}
                            className="btn btn-danger"
                          >
                            {heroBannerId ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* imageUrl */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Hero Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Width: ${HeroBannerImageUrlWidthForWeb}px X Height: ${HeroBannerImageUrlHeightForWeb}px)`}
                            aspectRatioInfo={
                              HeroBannerImageUrlWidthForWeb /
                              HeroBannerImageUrlHeightForWeb
                            }
                            registerName={"image"}
                          />
                          {heroBannerId && (
                            <a
                              href={heroBannerSingleData?.image}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )}
                        </div>
                      </div>
                      {/* imageUrl */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Home Ads URL
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Width: ${HeroBannerAdsUrlWidth}px X Height: ${HeroBannerAdsUrlHeight}px)`}
                            aspectRatioInfo={
                              HeroBannerAdsUrlWidth / HeroBannerAdsUrlHeight
                            }
                            registerName={"homeAdsImage"}
                          />
                          {heroBannerId && (
                            <a
                              href={heroBannerSingleData?.homeAdsImage}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Hero Banner List</h4>
            </div>
            <div className="card-body">
              {heroBannerDataLoading ? (
                <CustomLoader />
              ) : (
                <HeroBannerTable
                  heroBannerData={heroBannerData.data}
                  heroBannerUpdateHandler={heroBannerUpdateHandler}
                  heroBannerDataLoading={heroBannerDataLoading}
                  refetch={refetch}
                  clearErrors={clearErrors}
                  reset={reset}
                  size={size}
                  setHeroBannerId={setHeroBannerId}
                  page={page}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
