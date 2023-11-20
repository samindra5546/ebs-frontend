import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useConfigurationContext } from "../../../context/ConfigurationProvider";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import { imageDimensionChecker } from "../../../helpers/utilities";
import ImageDropzone from "../../Common/ImageDropzone";
import PageTitle from "../../SharedLayouts/PageTitle";
import TopAirlinesTable from "./TopAirlinesTable";

const TopAirlines = () => {
  const inputFormRef = useRef(null);
  const [topAirlineUpdate, setTopAirlineUpdate] = useState({});
  const { ImageConfiguration = {} } = useConfigurationContext();

  const TopAirlineImageUrlWidth = ImageConfiguration?.TopAirlineImageUrlWidth;
  const TopAirlineImageUrlHeight = ImageConfiguration?.TopAirlineImageUrlHeight;

  //getting all top airlines
  const {
    data: topAirlinesData = {},
    isLoading: topAirlinesLoading,
    refetch,
  } = useQuery(["/api/TopAirline/GetAll"]);

  //getting airlines
  const { data: airlinesData = {} } = useQuery([
    "/api/Airline/DropdownForAirlines",
  ]);

  //POST Add top airlines
  const { isLoading: addTopAirlinesLoading, mutate: addTopAirlines } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post("/api/TopAirline/Add", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  //update top airlines
  const { isLoading: updateTopAirlinesLoading, mutate: updateTopAirlines } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/TopAirline/Update", payload)),
      {
        onSuccess: () => {
          setTopAirlineUpdate({});
          refetch();
          reset();
        },
      },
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
          `Image should be width ${TopAirlineImageUrlWidth}px and height ${TopAirlineImageUrlHeight}px`,
          async (value) =>
            await imageDimensionChecker(
              TopAirlineImageUrlWidth,
              TopAirlineImageUrlHeight,
              value,
            ),
        )
        .required("Image is required"),
    })
    .required();

  //Top Airlines update schema
  const topAirlines_update_schema = yup
    .object()
    .shape({
      airlineId: yup
        .mixed()
        .oneOf(airlineDataId ?? [], "Airline is required")
        .required("Airline is required"),
      image: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              `Image should be width ${TopAirlineImageUrlWidth}px and height ${TopAirlineImageUrlHeight}px`,
              async (value) =>
                await imageDimensionChecker(
                  TopAirlineImageUrlWidth,
                  TopAirlineImageUrlHeight,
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
      topAirlineUpdate?.id ? topAirlines_update_schema : topAirlines_schema,
    ),
    defaultValues: {
      image: undefined,
    },
  });

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append("airlineId", data.airlineId);
    formData.append("isActive", data.isActive);
    if (typeof data.image === "object") {
      formData.append("image", data.image);
    } else {
      formData.append("image", null);
    }

    if (!topAirlineUpdate?.id) {
      // top airlines add mutatio
      addTopAirlines(formData);
    } else {
      formData.append("id", topAirlineUpdate?.id);

      // top airlines update mutation
      updateTopAirlines(formData);
    }
  };

  const setFormValues = (airline) => {
    setValue("airlineId", `${airline?.airlineId}`);
    setValue("isActive", airline?.isActive);
    setValue("image", airline?.imageUrl);

    setFocus("airlineId");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  const topAirlineUpdateHandler = (airline) => {
    clearErrors();
    setTopAirlineUpdate(airline);
    setFormValues(airline);
  };

  return (
    <div>
      <PageTitle activeMenu="Top Airlines" motherMenu="Configuration" />
      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {topAirlineUpdate?.id ? "Update" : "Create"} Top Airlines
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
                          Airline Name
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
                              Active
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
                          {!topAirlineUpdate?.id ? (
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

                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setTopAirlineUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            Cancel
                          </button>
                          {topAirlineUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormValues(topAirlineUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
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
                            lengthInfo={`(Width: ${TopAirlineImageUrlWidth}px X Height: ${TopAirlineImageUrlHeight}px)`}
                            aspectRatioInfo={
                              TopAirlineImageUrlWidth / TopAirlineImageUrlHeight
                            }
                            registerName={"image"}
                          />
                          {topAirlineUpdate?.imageUrl && (
                            <a
                              href={topAirlineUpdate?.imageUrl}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Top Airlines List</h4>
            </div>
            <div className="card-body">
              <TopAirlinesTable
                topAirlinesData={topAirlinesData.data}
                topAirlineUpdateHandler={topAirlineUpdateHandler}
                topAirlinesLoading={topAirlinesLoading}
                refetch={refetch}
                clearErrors={clearErrors}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopAirlines;
