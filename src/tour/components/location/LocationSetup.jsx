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

const LocationSetup = () => {
  const [locationSetupId, setLocationSetupId] = useState("");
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
  

  //company create schema
  const locationSetupScheme = yup
    .object({
      title: yup.string().trim().required("Policy Title is required.").nullable,
      name: yup.string().trim().required("Policy Name is required"),
      description: yup
        .string()
        .trim()
        .required("Policy Description is required"),
      policyType: yup.string().required("Policy Type is required"),
      percentage: yup.number().required("Refund percentage is required"),
      priorDays: yup.number().required(),
      adjustmentDays: yup.number().required(),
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
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(locationSetupScheme),
  });

  const onSubmit = (data) => {
    // if (refundPolicyId) {
    //   refundPolicyUpdateMutate({
    //     id: refundPolicyId,
    //     title: data.title,
    //     description: data.description,
    //     policyType: data.policyType,
    //     percentage: data.percentage,
    //     priorDays: data.priorDays,
    //     adjustmentDays: data.adjustmentDays
    //   });
    // } else {
    //   refundPolicyAddMutate({
    //     title: data.title,
    //     description: data.description,
    //     policyType: data.policyType,
    //     percentage: data.percentage,
    //     priorDays: data.priorDays,
    //     adjustmentDays: data.adjustmentDays
    //   });
    // }
    console.log(data);
  };


 
  return (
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
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-md-12">
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <label htmlFor="locationName">
                            Location Name
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="val-policy-name"
                            name="val-policy-name"
                            placeholder="Enter policy name"
                            {...register("locationName")}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )} */}
                        </div>
                        <div className="col-lg-4">
                          <label htmlFor="loctionType">
                            Location Type
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-title"
                            name="val-title"
                         
                            {...register("loctionType")}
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
                              {`error setting policy name`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4 ">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="latitude"
                          >
                            Latitude
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="val-policy-name"
                            name="val-policy-name"
                            placeholder="Enter policy name"
                            {...register("latitude")}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )} */}
                        </div>
                        <div className="col-lg-4 ">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="longitude"
                          >
                            Longitude
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            id="val-policy-name"
                            name="val-policy-name"
                            placeholder="Enter policy name"
                            {...register("latitude")}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )} */}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="mapLink"
                          >
                            Location Map Link
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <textarea
                            className="form-txtarea form-control"
                            id="val-refundPolicy-description"
                            name="val-refundPolicy-description"
                            rows="3"
                            placeholder="Enter Your Google Map Link"
                            {...register("mapLink")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-4">
                          <label className="col-lg-4 col-form-label">
                            Airlines Image
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-16">
                            <ImageDropzone
                              control={control}
                              lenghtInfo={"(Width: 240px X Height: 88px)"}
                              aspectRatioInfo={"350/150"}
                              // widthInfo={"350px"}
                              registerName={"image"}
                            />
                            {/* {topAirlineUpdate?.imageUrl && (
                            <a
                              href={topAirlineUpdate?.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )} */}
                          </div>
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          htmlFor="pointOfInterest"
                          className="mb-1 ms-4 ps-1"
                        >
                          Point Of Interest
                        </label>

                        <div className="col-lg-4">
                          <MultiSelectController
                            control={control}
                            listFieldName="suppliers"
                            {...register("pointOfInterest")}
                            //   listOptions={supplierOptions}
                          />
                        </div>

                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="weatherInformation"
                          >
                            Weather Information
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <textarea
                            className="form-txtarea form-control"
                            id="val-refundPolicy-description"
                            name="val-refundPolicy-description"
                            rows="3"
                            placeholder="Enter Your Google Map Link"
                            {...register("weatherInformation")}
                          ></textarea>
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )} */}
                        </div>

                        <div className="col-lg-4">
                          <label htmlFor="loctionType">
                            Location Currency
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-title"
                            name="val-title"
                          //default value
                            {...register("loctioCurrency")}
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
                              {`error setting policy name`}
                            </p>
                          )}
                        </div>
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
                            <button
                              type="button"
                              
                              className="btn btn-info"
                            >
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
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
   
      </div>
    </Fragment>
  );
};

export default LocationSetup;
