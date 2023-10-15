import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useConfigurationContext } from "../../../../context/ConfigurationProvider";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { imageDimensionChecker } from "../../../helpers/utilities";
import ImageDropzone from "../../Common/ImageDropzone";
import CustomLoader from "../../SharedLayouts/CustomLoader";
import PageTitle from "../../SharedLayouts/PageTitle";
import BannersTable from "./BannersTable";

const Banner = () => {
  const inputFormRef = useRef(null);
  const [bannerId, setBannerId] = useState("");
  const [bannerSingleData, setBannerSingleData] = useState({});
  const { ImageConfiguration = {} } = useConfigurationContext();

  const BannerImageUrlWidth = ImageConfiguration?.BannerImageUrlWidth;
  const BannerImageUrlHeight = ImageConfiguration?.BannerImageUrlHeight;

  //getting all Banners
  const {
    data: bannerData = {},
    isLoading: bannerDataLoading,
    refetch,
  } = useQuery(["/api/Banner/GetAll"]);

  //POST Add Banner
  const { isLoading: addBannerLoading, mutate: addBannerMutate } = useMutation(
    (payload) => mutationToaster(flightAPI.post("/api/Banner/Add", payload)),
    {
      onSuccess: () => {
        reset();
        refetch();
      },
    },
  );

  //update  Banner
  const { isLoading: bannerUpdateLoading, mutate: bannerUpdateMutate } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/Banner/Update", payload)),
      {
        onSuccess: () => {
          setBannerId("");
          refetch();
          reset();
        },
      },
    );

  //banner create schema
  const bannerSchema = yup
    .object({
      name: yup
        .string()
        .matches(
          /^[a-zA-Z\s]+$/,
          "Banner name must contain only letters and spaces",
        )
        .required("This field is required"),
      action: yup
        .string()
        .url("This is must be a valid url")
        .required("This field is required"),
      image: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value) => {
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          `Image should be width ${BannerImageUrlWidth}px and height ${BannerImageUrlHeight}px`,
          async (value) =>
            await imageDimensionChecker(
              BannerImageUrlWidth,
              BannerImageUrlHeight,
              value,
            ),
        )
        .required("Image is required"),
    })
    .required();

  //banner update schema
  const bannerUpdateSchema = yup
    .object({
      name: yup.string().trim().required("This field is required"),
      action: yup
        .string()
        .url("This is must be a valid url")
        .required("This field is required"),
      image: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              `Image should be width ${BannerImageUrlWidth}px and height ${BannerImageUrlHeight}px`,
              async (value) =>
                await imageDimensionChecker(
                  BannerImageUrlWidth,
                  BannerImageUrlHeight,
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
    resolver: yupResolver(bannerId ? bannerUpdateSchema : bannerSchema),
    defaultValues: {
      image: undefined,
    },
  });

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("action", data.action);
    formData.append("isActive", data.isActive);

    if (typeof data.image === "object") {
      formData.append("image", data.image);
    } else {
      formData.append("image", null);
    }

    if (!bannerId) {
      // top banner add mutation
      addBannerMutate(formData);
    } else {
      formData.append("id", bannerId);
      // top banner update mutation
      bannerUpdateMutate(formData);
    }
  };

  const setFormValues = (data) => {
    setValue("name", data?.name);
    setValue("action", data?.action);
    setValue("isActive", data?.isActive);
    setValue("image", data?.imageUrl);

    setFocus("name");
  };

  const bannerUpdateHandler = (data) => {
    clearErrors();
    setBannerId(data?.id);
    setBannerSingleData(data);
    setFormValues(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Banner"
        motherMenu="Promotion"
        pageContent="Banner"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {bannerId ? "Update" : "Create"} Banner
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
                      {/* Banner name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-banner-name"
                        >
                          Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-banner-name"
                            name="val-banner-name"
                            placeholder="Type banner name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action URL   */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-action-url"
                        >
                          Action URL
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="url"
                            className="form-control"
                            id="val-action-url"
                            name="val-action-url"
                            placeholder="Enter action URL"
                            {...register("action")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.action?.message}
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
                          {!bannerId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addBannerLoading}
                            >
                              {addBannerLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={bannerUpdateLoading}
                            >
                              {bannerUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {bannerId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(bannerSingleData);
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
                              setBannerId("");
                            }}
                            className="btn btn-danger"
                          >
                            {bannerId ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={`(Width: ${BannerImageUrlWidth}px X Height: ${BannerImageUrlHeight}px)`}
                            aspectRatioInfo={
                              BannerImageUrlWidth / BannerImageUrlHeight
                            }
                            registerName={"image"}
                          />
                          {bannerSingleData?.imageUrl && (
                            <a
                              href={bannerSingleData?.imageUrl}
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
              <h4 className="card-title">Banner List</h4>
            </div>
            <div className="card-body">
              {bannerDataLoading ? (
                <CustomLoader />
              ) : (
                <BannersTable
                  bannerData={bannerData.data}
                  bannerUpdateHandler={bannerUpdateHandler}
                  bannerDataLoading={bannerDataLoading}
                  refetch={refetch}
                  clearErrors={clearErrors}
                  reset={reset}
                  setBannerId={setBannerId}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
