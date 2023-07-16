import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import AirlinesTable from "./AirlinesTable";

//Airline create schema
const airline_schema = yup
  .object({
    name: yup
      .string()
      .required("Airline Name is required")
      .max(200, "Airline Name should not be more than 200 characters")
      .matches(
        /^[a-zA-Z\s]+$/,
        "Airline Name should not contain special characters or numbers"
      ),
    code: yup
      .string()
      .required("Airline Code is required")
      .max(50, "Airline Code should not be more than 50 characters")
      .matches(
        /^[a-zA-Z0-9]+$/,
        "Airline Code should not contain special characters"
      ),
  })
  .required();

const Airlines = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  // airline state
  const [airlineUpdate, setAirlineUpdate] = useState({});
  const [searchParam, setSearchParam] = useState("");
  // pagination state
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  // Airline submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(airline_schema),
    defaultValues: {
      airlineIcon: undefined,
    },
  });

  // Airline List Query
  const {
    data: { data: allAirlines = {} } = {},
    isLoading: allAirlinesLoading,
    refetch,
  } = useQuery(
    [
      `/api/Airline/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );
  // Post Mutation
  const { mutate: airlinePostMutation, isLoading: airlinePostLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Airline/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Update Mutation
  const { mutate: airlineUpdateMutation, isLoading: airlineUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Airline/Update", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          setAirlineUpdate({});
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airlineUpdate?.id) {
      airlinePostMutation(data);
    } else {
      data["id"] = airlineUpdate?.id;
      airlineUpdateMutation(data);
    }
  };

  //search handler
  const searchHandler = () => {
    setSearchParam(searchRef.current.value);
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setSearchParam("");
    searchRef.current.value = "";
  };

  const setFormValue = (airline) => {
    setValue("name", airline?.name);
    setValue("code", airline?.code);
    setFocus("name");
  };

  // airline update handler
  const airlineUpdateHandler = (airline) => {
    setAirlineUpdate(airline);
    setFormValue(airline);

    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airlines"
        motherMenu="General"
        pageContent="Airlines"
      />
      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {airlineUpdate?.id ? "Update" : "Create"} Airline
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(handleFormSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Airline Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter Airline Name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-code"
                        >
                          Airline Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            placeholder="Enter Airline Code"
                            {...register("code")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isActive"
                        >
                          Is Payment First
                        </label>
                        <div className="col-lg-6">
                          <div class="form-check form-switch">
                            <input
                              class="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                            />
                            <label class="form-check-label" for="isActive">
                              Is Payment First
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!airlineUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={airlinePostLoading}
                            >
                              {airlinePostLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={airlineUpdateLoading}
                            >
                              {airlineUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}

                          {airlineUpdate?.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValue(airlineUpdate);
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
                              setAirlineUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {airlineUpdate?.id ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    {/* image */}
                    {/* <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Airlines Icon
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 50px X Height: 50px)"}
                            aspectRatioInfo={"300/120"}
                            // widthInfo={"350px"}
                            imageWidth={"50px"}
                            imageHeight={"50px"}
                            registerName={"airlineIcon"}
                          />
                        </div>
                      </div>
                    </div> */}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Airlines List</h4>
              <div className="d-flex gap-2 justify-content-end">
                <div className="input-group transparent-append mb-2">
                  <input
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                    onKeyDown={handleKeyDown}
                  />

                  {!!searchParam && (
                    <div
                      className="input-group-text c-pointer"
                      onClick={() => searchClearHandler()}
                    >
                      <i className="fa fa-xmark" />
                    </div>
                  )}
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => searchHandler()}
                >
                  Search
                </button>
              </div>
            </div>
            <div className="card-body">
              <AirlinesTable
                allAirlines={allAirlines}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                airlineUpdateHandler={airlineUpdateHandler}
                allAirlinesLoading={allAirlinesLoading}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Airlines;
