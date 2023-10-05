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
  const inputFormRef = useRef(null);
  const initialData = {
    locationName: "",
    pointsOfInterests: [
      {
        poiName: "",
        description: "",
        isActive: "",
        pointsOfInterestContents: [
          {
            path: "",
            position: "",
          },
        ],
      },
    ],
  };
  const [initialFormData, setInitialFormData] = useState(initialData);

  //pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: packageTagCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          tourBackEnd.post("http://localhost:8089/api/v1/locations", payload),
        ),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // location update mutation
  const { mutate: locationUpdateMutate, isLoading: packageTagUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          tourBackEnd.put(
            `http://localhost:8089/api/v1/locations/${locationSetupId}`,
            payload,
          ),
        ),
      {
        onSuccess: () => {
          reset();
          refetch();
          setShowLocationList(true);
        },
      },
    );

  // get all location list
  const {
    isLoading: allLocationLoading,
    refetch,
    data: allLocationList,
  } = useQuery(
    [`http://localhost:8089/api/v1/locations?pageNumber=${0}&pageSize=${size}`],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
        if (locationData?.length >= 1) {
          // setAddPoi(true);
          // setShowLocationList(true);
        }
      },
    },
  );

  const locationData = allLocationList?.content;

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
      locationMapLink: yup
        .string("please put a valid link")
        .typeError("Put a valid latitude")
        .trim()
        .required("please enter a location map link"),
      weather: yup.string("please put a valid weather inofrmation"),
    })
    .required();

  // Location submit form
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
    // resolver: yupResolver(locationSetupScheme),
    defaultValues: initialFormData,
  });
  const covertToFormData = async (obj, jsonObject) => {
    const formData = new FormData();
    formData.append("request", JSON.stringify(jsonObject));

    if (!!obj && Array.isArray(obj)) {
      const fetchPromises = obj.map(async (item) => {
        const fileInputName = "files";

        if (item.file instanceof File) {
          formData.append(fileInputName, item.file);
        } else {
          try {
            const response = await fetch(item.file);
            const blob = await response.blob();
            const existingFile = new File([blob], "image.jpg", {
              type: "image/jpeg",
            });
            formData.append(fileInputName, existingFile);
          } catch (error) {
            console.error("Error fetching the image:", error);
          }
        }
      });

      // Wait for all fetch promises to resolve before returning the formData
      await Promise.all(fetchPromises);

      return formData;
    }
  };

  // const covertToFormDataOld = (obj, jsonObject) => {
  // 	const formData = new FormData()
  // 	formData.append('request', JSON.stringify(jsonObject))

  // 	if (!!obj && Array.isArray(obj)) {
  // 		obj.forEach(async (item, index) => {
  // 			const fileInputName = `files`

  // 			if (item.file instanceof File) {
  // 				formData.append(fileInputName, item.file)
  // 			}
  // 		})

  // 		return formData
  // 	}
  // }

  const onSubmit = (data) => {
    console.log({ data });

    const { imageList, ...rest } = data;

    const arrayOfObjects = imageList.reduce((result, innerArray) => {
      return result.concat(innerArray);
    }, []);

    covertToFormData(arrayOfObjects, rest).then((converted) => {
      if (locationSetupId) {
        locationUpdateMutate(converted);
      } else {
        locationCreateMutate(converted);
      }
    });

    //old code

    // const converted = covertToFormDataOld(arrayOfObjects, rest);
    // if (locationSetupId) {
    // 	locationUpdateMutate(converted)
    // } else {
    // 	locationCreateMutate(converted)
    // }
  };

  const updateHandler = async (data) => {
    console.log({ data });
    setAddPoi(true);
    setInitialFormData(data);
    setLocationSetupId(data?.id);

    setValue("locationName", data.locationName);
    setValue("description", data.description);
    setValue("latitude", data.latitude);
    setValue("longitude", data.longitude);
    setValue("locationMapLink", data.locationMapLink);
    setValue("localCurrency", data.localCurrency);
    setValue("localLanguage", data.localLanguage);
    setValue("weather", data.weather);

    if (data.pointsOfInterests && Array.isArray(data.pointsOfInterests)) {
      await Promise.all(
        data.pointsOfInterests.map(async (item, parentIndex) => {
          setValue(`pointsOfInterests[${parentIndex}].poiName`, item.poiName);
          setValue(
            `pointsOfInterests[${parentIndex}].description`,
            item.description,
          );
          setValue(`pointsOfInterests[${parentIndex}].id`, item.id);

          if (
            item.pointsOfInterestContents &&
            Array.isArray(item.pointsOfInterestContents)
          ) {
            const contentPromises = item.pointsOfInterestContents.map(
              async (content, index) => {
                try {
                  const response = await fetch(content?.path);
                  const blob = await response.blob();
                  const urlObj = new URL(content?.path);
                  const fileName = urlObj.pathname.split("/").pop();
                  const existingFile = new File([blob], fileName, {
                    type: "image/webp",
                  });

                  console.log({ blob });

                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`,
                    existingFile?.name,
                  );
                  setValue(
                    `imageList.${parentIndex}.${index}.file`,
                    existingFile,
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.id`,
                    content?.id,
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
                    content?.position,
                  );
                } catch (error) {
                  console.error("Error fetching the image:", error);
                }
              },
            );

            // Wait for all contentPromises to resolve before continuing
            await Promise.all(contentPromises);
          }
        }),
      );

      setShowLocationList(!showLocationList);
    }
  };

  // const updateHandler = async (data) => {
  // 	setInitialFormData(data)
  // 	setLocationSetupId(data?.id)

  // 	setValue('locationName', data.locationName)
  // 	setValue('description', data.description)
  // 	setValue('latitude', data.latitude)
  // 	setValue('longitude', data.longitude)
  // 	setValue('locationMapLink', data.locationMapLink)
  // 	setValue('localCurrency', data.localCurrency)
  // 	setValue('localLanguage', data.localLanguage)
  // 	setValue('weather', data.weather)

  // 	if (data.pointsOfInterests && Array.isArray(data.pointsOfInterests))
  // 		await Promise.all(
  // 			data.pointsOfInterests.map(async (item, parentIndex) => {
  // 				setValue(`pointsOfInterests[${parentIndex}].poiName`, item.poiName)
  // 				setValue(`pointsOfInterests[${parentIndex}].description`, item.description)
  // 				setValue(`pointsOfInterests[${parentIndex}].id`, item.id)
  // 				if (item.pointsOfInterestContents && Array.isArray(item.pointsOfInterestContents))
  // 					await Promise.all(
  // 						item.pointsOfInterestContents.map(async (content, index) => {
  // 							try {
  // 								const response = await fetch(content?.path)
  // 								const blob = await response.blob()
  // 								const existingFile = new File([blob], 'image.jpg', { type: 'image/jpeg' })

  // 								setValue(`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`, existingFile?.name)
  // 							} catch (error) {
  // 								console.error('Error fetching the image:', error)
  // 							}
  // 							setValue(`imageList.${parentIndex}.${index}.file`, content?.path)

  // 							setValue(`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.id`, content?.id)
  // 							setValue(`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`, content?.position)
  // 							setShowLocationList(!showLocationList)
  // 						})
  // 					)
  // 			})
  // 		)
  // }

  const poiToggleHandler = () => {
    setAddPoi((addPoi) => !addPoi);
  };

  const firstEmptyRow = [];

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
            setLocationSetupId(false);
            reset();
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
                refetch={refetch}
                setLocationSetupId={setLocationSetupId}
                updateHandler={updateHandler}
                data={locationData}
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
                                    <p className="text-danger m-0">
                                      {" "}
                                      {errors?.locationMapLink?.message}
                                    </p>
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
                    onChange={poiToggleHandler}
                    value={true}
                    id="isActive"
                    className="form-check-input"
                    role="switch"
                    type="checkbox"
                    // checked={true}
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
