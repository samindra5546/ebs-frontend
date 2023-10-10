import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { imageDimensionChecker } from "../../../helpers/utilities";
import ImageDropzone from "../../Common/ImageDropzone";
import CustomLoader from "../../SharedLayouts/CustomLoader";
import PageTitle from "../../SharedLayouts/PageTitle";
import HeroBannerTable from "./HeroBannerTable";
import useUrlPagination from "../../../hooks/useUrlPagination";

const HeroBanner = () => {
  const inputFormRef = useRef(null);
  const [heroBannerId, setHeroBannerId] = useState("");
  const [heroBannerSingleData, setHeroBannerSingleData] = useState({});

  const { page, size } = useUrlPagination();

  //getting all hero Banners
  const {
    data: heroBannerData = {},
    isLoading: heroBannerDataLoading,
    refetch,
  } = useQuery(["/api/Banner/GetAll"]);

  //POST Add Banner
  const { isLoading: addHeroBannerLoading, mutate: addHeroBannerMutate } =
    useMutation(
      (payload) => mutationToaster(flightAPI.post("/api/Banner/Add", payload)),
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
        mutationToaster(flightAPI.put("/api/Banner/Update", payload)),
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
      headerSubText: yup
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
          "Image should be width 662px and height 200px",
          async (value) => await imageDimensionChecker(662, 200, value),
        )
        .required("Image is required"),
    })
    .required();

  //hero banner update schema
  const heroBannerUpdateSchema = yup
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
              "Image should be width 662px and height 200px",
              async (value) => await imageDimensionChecker(662, 200, value),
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
    setValue("headerSubText", data?.headerSubText);
    setValue("isActive", data?.isActive);
    setValue("image", data?.imageUrl);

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
        motherMenu="Promotion"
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
                            placeholder="Type header text"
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
                            type="url"
                            className="form-control"
                            id="val-action-url"
                            name="val-action-url"
                            placeholder="Enter action URL"
                            {...register("headerSubText")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.headerSubText?.message}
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
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Hero Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 662px X Height: 200px)"}
                            aspectRatioInfo={"350/150"}
                            // widthInfo={"350px"}
                            registerName={"image"}
                          />
                          {heroBannerSingleData?.imageUrl && (
                            <a
                              href={heroBannerSingleData?.imageUrl}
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

