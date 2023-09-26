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
import tourBackEnd from "../../tour-api/tourAxiosInstance";

const LocationSetup = () => {
  const [addPoi, setAddPoi] = useState(false);
  const [locationSetupId, setLocationSetupId] = useState("");
  const [showLocationList, setShowLocationList] = useState(true);
  const [testData, setTestData] = useState([
    {
      locationName: "Saint martin",
      description: "DSFFD",
      locationType: {
        id: 1,
        name: "inbound",
      },

      latitude: 12,
      longitude: 12,
      mapLink: "jdncjsn",
      pointsOfInterest: [
        {
          pointsOfInterestContents: [
            {
              image: "",
              imageTitle: "",
              imagePosition: "",
            },
          ],
          name: "Inbound",
        },
      ],
      localCurrency: "bdt",
      weatherInformation: "good",
    },
  ]);
  const inputFormRef = useRef(null);

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: packageTagCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          tourBackEnd.post("http://localhost:8089/api/v1/location", payload),
        ),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
  //   useUrlPagination();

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
      description: yup.string("Please enter a valid location name").trim(),
      localCurrency: yup
        .string("Please enter Valid Local Currency")
        .trim()
        .nullable(),
      localLanguage: yup
        .string("Please enter Valid Local Language")
        .trim()
        .nullable(),
      latitude: yup
        .string("Put a valid latitude")
        .typeError("Put a valid latitude")
        .trim()
        .required("Required"),
      longitude: yup.string("Put a valid longitude").required(),
      locationMapLink: yup.string("please put a valid link"),
      weather: yup.string("please put a valid weather inofrmation"),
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

  const convertModelToFormData = (model, form, namespace = "") => {
    let formData = form || new FormData();
    let formKey;

    for (let propertyName in model) {
      if (!model.hasOwnProperty(propertyName) || !model[propertyName]) continue;
      let formKey = namespace ? `${namespace}[${propertyName}]` : propertyName;
      if (model[propertyName] instanceof Date)
        formData.append(formKey, model[propertyName].toISOString());
      else if (model[propertyName] instanceof Array) {
        model[propertyName].forEach((element, index) => {
          const tempFormKey = `${formKey}[${index}]`;
          convertModelToFormData(element, formData, tempFormKey);
        });
      } else if (
        typeof model[propertyName] === "object" &&
        !(model[propertyName] instanceof File)
      )
        convertModelToFormData(model[propertyName], formData, formKey);
      else formData.append(formKey, model[propertyName].toString());
    }
    return formData;
  };

  const onSubmit = (data) => {
    console.log({ data });
    const convertedData = convertModelToFormData(data);
    console.log({ convertedData });
    locationCreateMutate(convertedData);
  };

  const updateHandler = (data) => {
    setValue("locationName", data.locationName);
  };

  const poiHandler = () => {
    setAddPoi(!addPoi);
  };
  // console.log(addPoi);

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

  const firstEmptyRow = [
    // {
    //   poiName: "",
    //   description: "",
    //   isActive: true,
    //   pointsOfInterestContents: [
    //     {
    //       image: {},
    //       imageTitle: "",
    //       imagePosition: "",
    //     },
    //   ],
    // },
  ];

  return (
    <>
      <PageTitle
        activeMenu={!!showLocationList ? `Location List` : "Location Setup"}
        motherMenu="Tour Configuration"
        pageContent="Location Setup"
      />

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ backgroundColor: "#362465", marginRight: "5px" }}
          className="btn btn-success mb-3"
          onClick={() => {
            setShowLocationList(!showLocationList);
          }}
        >
          {showLocationList ? "Add Location" : "Back To List"}
        </button>
      </div>

      {showLocationList ? (
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <LocationListsTable
                updateHandler={updateHandler}
                data={testData}
              />
            </div>
          </div>
        </div>
      ) : (
        <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
          <Fragment>
            <div ref={inputFormRef} />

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
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              htmlFor="locationName"
                              className="col-lg-2 col-form-label"
                            >
                              Location Name
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-9">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Enter location name"
                                {...register("locationName")}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors?.locationName?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              htmlFor="description"
                              className="col-lg-2 col-form-label"
                            >
                              Description
                            </label>
                            <div className="col-lg-9">
                              <input
                                type="text"
                                className="form-control"
                                placeholder="Enter description"
                                {...register("description")}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors?.description?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-12">
                          <div className="row">
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="latitude"
                                >
                                  Latitude
                                  <span className="text-danger ps-1">*</span>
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
                            </div>
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="longitude"
                                >
                                  Longitude
                                  <span className="text-danger ps-1">*</span>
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
                          </div>
                        </div>
                        <div className="col-xl-12">
                          <div className="row">
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="locationMapLink"
                                >
                                  Location Map Link
                                  <span className="text-danger ps-1">*</span>
                                </label>
                                <div className="col-lg-6">
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter Map Link"
                                    {...register("locationMapLink")}
                                  />
                                  {errors && (
                                    <p className="text-danger m-0">{}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  htmlFor="localCurrency"
                                  className="col-lg-4 col-form-label"
                                >
                                  Local Currency
                                </label>
                                <div className="col-lg-6">
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter Local Currency"
                                    {...register("localCurrency")}
                                  />
                                  {errors && (
                                    <p className="text-danger m-0">
                                      {errors?.localCurrency?.message}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-12">
                          <div className="row">
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  htmlFor="localLanguage"
                                  className="col-lg-4 col-form-label"
                                >
                                  Local Language
                                </label>
                                <div className="col-lg-6">
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter Local Language"
                                    {...register("localLanguage")}
                                  />
                                  {errors && (
                                    <p className="text-danger m-0">
                                      {errors?.localCurrency?.message}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="weather"
                                >
                                  Weather Information
                                </label>
                                <div className="col-lg-6">
                                  <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter Weather Information"
                                    {...register("weather")}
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

                <div className="form-check form-switch">
                  <input
                    onChange={poiHandler}
                    value={true}
                    id="isActive"
                    className="form-check-input"
                    role="switch"
                    type="checkbox"
                  />
                </div>
              </div>

              {/* fragment for points of interest */}

              {addPoi && (
                <div className="form-group mb-3 row mt-2">
                  <PointsOfInterest
                    errors={errors}
                    register={register}
                    setValue={setValue}
                    watch={watch}
                    control={control}
                    pointsOfInterests={firstEmptyRow}
                  />
                </div>
              )}
            </div>
          </Fragment>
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
        </form>
      )}
    </>
  );
};

export default LocationSetup;
