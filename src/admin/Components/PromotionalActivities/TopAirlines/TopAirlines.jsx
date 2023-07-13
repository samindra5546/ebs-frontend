import { yupResolver } from "@hookform/resolvers/yup";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import ImageDropzone from "../../Common/ImageDropzone";
import PageTitle from "../../SharedLayouts/PageTitle";
import TopAirlinesTable from "./TopAirlinesTable";
import { useMutation, useQuery } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { imageDimensionChecker } from "../../../utils/helperUtils";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import CustomLoader from "../../SharedLayouts/CustomLoader";

const TopAirlines = () => {
  const inputFormRef = useRef(null);
  const [topAirlineId, setTopAirlineId] = useState("");
  const [singleTopAirline, setSingleTopAirline] = useState({});
  // const

  //getting all top airlines
  const {
    data: topAirlinesData = {},
    isLoading: topAirlinesLoading,
    refetch,
  } = useQuery(["/api/TopAirline/GetAll"]);

  //getting airlines
  const { data: airlinesData = {}, isLoading: airlinesLoading } = useQuery([
    "/api/Airline/DropdownForAirlines",
  ]);

  //POST Add top airlines
  const { isLoading: addTopAirlinesLoading, mutate: addTopAirlines } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/TopAirline/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          reset();
          refetch();
        },
        onError: ({ response }) => {
          response?.data?.data?.map((msg) => notifyError(msg));
        },
      }
    );

  //update top airlines
  const { isLoading: updateTopAirlinesLoading, mutate: updateTopAirlines } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/TopAirline/Update", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          setTopAirlineId("");
          refetch();
          reset();
        },
        onError: ({ response }) => {
          response?.data?.data?.map((msg) => notifyError(msg));
        },
      }
    );

  // airline array data for validation
  const airlineDataId = airlinesData?.data?.map((item) => `${item.id}`);

  //Top Airlines create schema
  const topAirlines_schema = yup
    .object({
      airlineId: yup
        .mixed()
        .oneOf(airlineDataId ?? [], "Airline is required")
        .required("Airline is required"),
      image: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value) => {
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          "Image should be width 240px and height 88px",
          async (value) => await imageDimensionChecker(240, 88, value)
        )
        .required("Image is required"),
    })
    .required();

  //Top Airlines update schema
  const topAirlines_update_schema = yup
    .object(
      {
        airlineId: yup
          .mixed()
          .oneOf(airlineDataId ?? [], "Airline is required")
          .required("Airline is required"),
        image: yup
          .mixed()
          // .test("fileSize", "Maximum file size 3MB", function (value) {
          //   if (value) {
          //     return value?.size <= 3000000;
          //   } else {
          //     return true;
          //   }
          // })
          .test(
            "fileDimension",
            "Image should be width 240px and height 88px",
            function (value) {
              if (value) {
                return async (value) =>
                  await imageDimensionChecker(240, 88, value);
              } else {
                return true;
              }
            }
          )
          .nullable(),
      },
      [["image", "image"]]
    )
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
    resolver: yupResolver(
      topAirlineId ? topAirlines_update_schema : topAirlines_schema
    ),
    defaultValues: {
      image: undefined,
    },
  });

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append("airlineId", data.airlineId);
    formData.append("isActive", data.isActive);
    formData.append("image", data.image);

    if (!topAirlineId) {
      // top airlines add mutation
      addTopAirlines(formData);
    } else {
      formData.append("id", topAirlineId);
      // top airlines update mutation
      updateTopAirlines(formData);
    }
  };

  const topAirlineUpdateHandler = (data) => {
    clearErrors();
    setTopAirlineId(data.id);
    setFormValues(data);
    setFocus("airlineId");
    setSingleTopAirline(data);
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const setFormValues = (data) => {
    setValue("airlineId", data.airlineId);
    setValue("image", data.imageUrl);

    setFocus("airlineId");
  };

  return (
    <div>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Top Airlines"
        motherMenu="Promotional Activities"
        pageContent="Top Airlines"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {topAirlineId ? "Update" : "Add"} Top Airline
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
                      {/* name */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-airlineId"
                        >
                          Airline
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-airlineId"
                            name="val-airlineId"
                            {...register("airlineId")}
                          >
                            <option value={""} hidden>
                              Please Select Airline
                            </option>
                            {airlinesData?.data?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.airlineId?.message}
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
                              className="form-check-input"
                              role="switch"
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
                          {!topAirlineId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addTopAirlinesLoading}
                            >
                              {addTopAirlinesLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateTopAirlinesLoading}
                            >
                              {updateTopAirlinesLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {topAirlineId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleTopAirline);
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
                              setTopAirlineId("");
                            }}
                            className="btn btn-danger"
                          >
                            {topAirlineId ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Airlines Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 240px X Height: 88px)"}
                            aspectRatioInfo={"350/150"}
                            // widthInfo={"350px"}
                            registerName={"image"}
                          />
                          {singleTopAirline?.data?.imageUrl && (
                            <a
                              href={singleTopAirline?.data?.imageUrl}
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
              <h4 className="card-title">Top Airlines List</h4>
            </div>
            <div className="card-body">
              {topAirlinesLoading ? (
                <CustomLoader />
              ) : (
                <TopAirlinesTable
                  topAirlinesData={topAirlinesData.data}
                  topAirlineUpdateHandler={topAirlineUpdateHandler}
                  topAirlinesLoading={topAirlinesLoading}
                  refetch={refetch}
                  clearErrors={clearErrors}
                  reset={reset}
                  setTopAirlineId={setTopAirlineId}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopAirlines;
