import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import TableSearchBar from "../../../utils/mutationToaster";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";
import MultiSelectController from "../../../admin/Components/Common/TripDetailsInputs/MultiSelectController";
import ImageTable from "../dynamic-image-table/imageTable.component";
import LocationListsTable from "./LocationListsTable";
import PointsOfInterest from "../dynamic-point-of-interest-form/pointOfInterestForm.component";

const LocationSetup = () => {
  const [locationSetupId, setLocationSetupId] = useState("");
  const [testData, setTestData] = useState([
    {
      locationName: "Saint martin",
      locationType: {
        id: 1,
        name: "inbound",
      },

      latitude: 12,
      longitude: 12,
      mapLink: "jdncjsn",
      pointOfInterest: [
        {
          id: 1,
          name: "Inbound",
        },
        {
          id: 2,
          name: "Outbound",
        },
      ],
      localCurrency: [
        {
          id: 1,
          name: "Inbound",
        },
        {
          id: 2,
          name: "Outbound",
        },
      ],
      weatherInformation: "good",
    },
    {
      locationName: "Bandarban",
      locationType: {
        id: 2,
        name: "Outbound",
      },
      latitude: 123,
      longitude: 123,
      mapLink: "jdncjdffvsn",
      pointOfInterest: [
        {
          id: 1,
          name: "Inbound",
        },
        {
          id: 2,
          name: "Outbound",
        },
      ],
      localCurrency: [
        {
          id: 1,
          name: "Inbound",
        },
        {
          id: 2,
          name: "Outbound",
        },
      ],
      weatherInformation: "good good",
    },
  ]);
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //   isLoading: allRefundPoliciesLoading,
  //   refetch,
  //   data: allRefundPolicies,
  // } = useQuery(
  //   [
  //     `/api/Company/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
  //   ],
  //
  //   {
  //     onSuccess: ({ data = {} }) => {
  //       rollbackPageByRecords(data?.totalRecords);
  //     },
  //   },
  // );

  const titles = [
    {
      id: 1,
      name: "Inbound",
    },
    {
      id: 2,
      name: "Outbound",
    },
  ];

  const titlesId = titles.map((tit) => `${tit.id}`);

  //location create schema
  const locationSetupScheme = yup
    .object({
      locationName: yup
        .string("Please enter a valid location name")
        .trim()
        .required("Location name is required."),
      locationType: yup
        .mixed()
        .oneOf(titlesId ?? [], "Select at least one type")
        .required("Policy Type is required"),
      localCurrency: yup
        .mixed()
        .oneOf(titlesId ?? [], "Select at least one type")
        .required("Local currency is required"),
      latitude: yup.string("Put a valid latitude").trim(),
      longitude: yup.string("Put a valid longitude"),
      mapLink: yup.string("please put a valid link"),
      weatherInformation: yup.string("please put a valid weather inofrmation"),
    })
    .required();

  // // company create mutation
  // const { mutate: refundPolicyAddMutate, isLoading: refundPolicyLoading } =
  //   useMutation(
  //     (payload) =>
  //       mutationToaster(globalAxiosInstance.post("/api/Company/Add", payload)),
  //     {
  //       onSuccess: () => {
  //         reset();
  //         refetch();
  //       },
  //     },
  //   );
  //
  // // company update mutation
  // const { mutate: refundPolicyUpdateMutate } = useMutation(
  //   (payload) =>
  //     mutationToaster(globalAxiosInstance.put("/api/Company/Update", payload)),
  //   {
  //     onSuccess: () => {
  //       refetch();
  //       reset();
  //       setRefundPolicyId("");
  //       setSingleRefundPolicy("");
  //     },
  //   },
  // );

  // company submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(locationSetupScheme),
    // defaultValues: {
    //   locationName: "",
    //   locationType: "11",
    // },
  });

  const onSubmit = (data) => {
    console.log({ data });
  };

  const updateHandler = (data) => {
    setValue("locationName", data.locationNameTest);
    setValue("locationType", data.locationType[0].name);
  };

  // const testData = [
  //   {
  //     locationNameTest: "sAINT MARTIN",
  //     locationType: [
  //       {
  //         id: 1,
  //         name: "Inbound",
  //       },
  //     ],
  //   },
  // ];
  // console.log({ errors });

  const firstEmptyRow = [{}];

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div ref={inputFormRef} />
          <PageTitle
            activeMenu="Location Setup"
            motherMenu="Tour Configuration"
            pageContent="Location Setup"
          />
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">
                    {locationSetupId ? "Update" : "Add"} Location
                  </h4>
                </div>
                <div className="card-body">
                  <div className="form-validation">
                    <div className="row">
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="locationName"
                            className="col-lg-4 col-form-label"
                          >
                            Location Name
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter policy name"
                              {...register("locationName")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.locationName?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="loctionType"
                            className="col-lg-4 col-form-label"
                          >
                            Location Type
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <select
                              className="form-select"
                              {...register("locationType")}
                            >
                              <option value={""} hidden>
                                Please select title
                              </option>
                              {titles.map(({ id, name }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ))}
                            </select>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.locationType?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="latitude"
                          >
                            Latitude
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter Latitude"
                              {...register("latitude")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.latitude?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="longitude"
                          >
                            Longitude
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter Longitude"
                              {...register("longitude")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.longitude?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="mapLink"
                          >
                            Location Map Link
                          </label>
                          <div className="col-lg-6">
                            <textarea
                              className="form-txtarea form-control"
                              rows="2"
                              placeholder="Enter Your Google Map Link"
                              {...register("mapLink")}
                            ></textarea>
                            {errors && <p className="text-danger m-0">{}</p>}
                          </div>
                        </div>

                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="loctionType"
                            className="col-lg-4 col-form-label"
                          >
                            Local Currency
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <select
                              className="form-select"
                              {...register("localCurrency")}
                            >
                              <option value={""} hidden>
                                Select currency
                              </option>
                              {titles.map(({ id, name }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ))}
                            </select>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.localCurrency?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="weatherInformation"
                          >
                            Weather Information
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter Weather Information"
                              {...register("weatherInformation")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.weatherInformation?.message}
                              </p>
                            )}
                          </div>

                          {/* {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )} */}
                        </div>
                      </div>
                    </div>

                    <hr />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fragment>
        <Fragment>
          <div ref={inputFormRef} />

          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {locationSetupId ? "Update" : "Add"} Point of Interest
              </h4>
            </div>

            {/* fragment for points of interest */}
            <div className="form-group mb-3 row mt-2">
              <PointsOfInterest
                errors={errors}
                register={register}
                setValue={setValue}
                watch={watch}
                control={control}
                image={firstEmptyRow}
              />
            </div>

            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                {!locationSetupId ? (
                  <button type="submit" className="btn btn-primary">
                    Save
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary">
                    Update
                  </button>
                )}
                {locationSetupId && (
                  <button type="button" className="btn btn-info">
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  // onClick={() => {
                  //   reset();
                  //   setRefundPolicyId("");
                  // }}
                  className="btn btn-danger"
                >
                  {locationSetupId ? "Cancel" : "Reset"}
                </button>
              </div>
            </div>
          </div>
        </Fragment>
      </form>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-body">
            <LocationListsTable updateHandler={updateHandler} data={testData} />
          </div>
        </div>
      </div>
    </>
  );
};

export default LocationSetup;
