import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import * as yup from "yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";

const InquirySetup = () => {
  const [showInquiryList, setShowInquiryList] = useState(true);
  const [inquirySetupId, setInquirySetupId] = useState(true);
  const inputFormRef = useRef(null);

  //
  // Location submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    // resolver: yupResolver(locationSetupScheme),
    // defaultValues: initialFormData,
  });

  const allImagePosition = [
    {
      id: 1,
      name: "lk",
    },
    {
      id: 2,
      name: "lk",
    },
  ];

  //
  const { fields, append, remove } = useFieldArray({
    control,
    name: `pointsOfInterests`,
  });

  return (
    <>
      <PageTitle
        activeMenu={
          !!showInquiryList
            ? `Packege Inquiry List`
            : "Packege Inquiry Response"
        }
        motherMenu="Packege"
        pageContent="Location Setup"
      />

      <div className="d-flex flex-lg-row flex-column justify-content-between px-4">
        <h3 className="">Package Inquiry Response</h3>
        <button
          type="button"
          style={{ backgroundColor: "#362465", marginRight: "5px" }}
          className="btn btn-success mb-3"
          //   onClick={() => {
          //     setShowLocationList(!showLocationList);
          //     setAddPoi(false);
          //     setLocationSetupId(false);
          //     reset();
          //   }}
        >
          {showInquiryList ? "Add Location" : "Back To List"}
        </button>
      </div>

      <Fragment>
        <div ref={inputFormRef} />

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {inquirySetupId ? "Update" : "Add"} Location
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
                          Inquiry Id
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-4">
                          <Controller
                            control={control}
                            name={`pointsOfInterests`}
                            render={({ field, fieldState: { error } }) => (
                              <>
                                <select
                                  className={`form-select border-light ${
                                    error?.message ? "border-danger" : ""
                                  }`}
                                  id="imagePosition-id"
                                  name="imagePosition"
                                  {...field}
                                >
                                  <option value={""} hidden>
                                    Select one
                                  </option>
                                  {allImagePosition?.map(
                                    ({ name = "", id = "" }) => (
                                      <option value={id} key={id}>
                                        {name}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </>
                            )}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors?.locationName?.message}
                            </p>
                          )} */}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="form-group mb-1 row">
                        <label
                          htmlFor="description"
                          className="col-lg-2 col-form-label"
                        >
                          Inquiry Description
                        </label>
                        <div className="col-lg-10 pt-1">
                          <p
                            type="text"
                            placeholder="Enter description"
                            {...register("description")}
                          >
                            sdcs
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="row">
                        <div className="col-xl-6">
                          <div className="form-group mb-1 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="latitude"
                            >
                              Customer Email
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-8 pt-1">
                              <p
                                type="text"
                                placeholder="Enter description"
                                {...register("description")}
                              >
                                sdcs
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="row">
                        <div className="col-xl-6">
                          <div className="form-group mb-1 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="latitude"
                            >
                              Customer Phone
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-8 pt-1">
                              <p
                                type="text"
                                placeholder="Enter description"
                                {...register("description")}
                              >
                                sdcs
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="row">
                        <div className="col-xl-6">
                          <div className="form-group mb-1 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="latitude"
                            >
                              Inquiry Date
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-8 pt-1">
                              <p
                                type="text"
                                placeholder="Enter description"
                                {...register("description")}
                              >
                                sdcs
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="row">
                        <div className="col-xl-6">
                          <div className="form-group mb-1 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="latitude"
                            >
                              Response Date
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-8 pt-1">
                              <p
                                type="text"
                                placeholder="Enter description"
                                {...register("description")}
                              >
                                sdcs
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      <div className="row">
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-2 col-form-label"
                              htmlFor="locationMapLink"
                            >
                              Response Text
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-8">
                              <input
                                type="text"
                                className="form-control border-light"
                                placeholder="Enter Response"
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
                              Next Reminder Date
                            </label>

                            <div className="col-lg-8">
                              <input
                                type="date"
                                className="form-control border-light"
                                id={name}
                                placeholder=""
                                // min={min}
                                {...(register && name && register(name))}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors?.[name]?.message}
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
                          <div className="form-group mb-3 row d-flex align-items-center">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="isActive"
                            >
                              Status
                            </label>
                            <div className="col-lg-8">
                              <p className="d-inline-block mb-0">
                                <input
                                  defaultChecked
                                  type="radio"
                                  name="val-inquiryType"
                                  value="TOUR_SPECIFIC"
                                  className="align-middle"
                                  {...register("inquiryType")}
                                  onClick={() =>
                                    setIsTourSpecificTourinquery(true)
                                  }
                                />
                                <span className="px-2">Reminder</span>
                              </p>
                              <p className="d-inline-block mb-0">
                                <input
                                  type="radio"
                                  name="val-inquiryType"
                                  value="GENERAL"
                                  className="align-middle"
                                  {...register("inquiryType")}
                                  onClick={() =>
                                    setIsTourSpecificTourinquery(false)
                                  }
                                />
                                <span className="px-2">Close Inquiry</span>
                              </p>
                            </div>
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
    </>
  );
};

export default InquirySetup;
