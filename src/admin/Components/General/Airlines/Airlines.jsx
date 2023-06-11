import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import AirlinesTable from "./AirlinesTable";

//Airline create schema
const airline_schema = yup
  .object({
    airlineName: yup.string().required("Airline Name is required"),
    airlineCode: yup.string().required("Airline Code is required"),
  })
  .required();

const Airlines = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  // airline state
  const [airlineId, setAirlineId] = useState("");
  const [airlineSearch, setAirlineSearch] = useState("");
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
    formState: { errors },
  } = useForm({
    resolver: yupResolver(airline_schema),
  });

  // Airline List Query
  const {
    data: { data: allAirlines = {} } = {},
    isLoading: allAirlinesLoading,
    refetch,
  } = useQuery(
    [
      `/api/Airline/GetAll?AirlineName=${airlineSearch}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: (res) => {
        if (!res.isSuccess) {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  // Post Mutation
  const { mutate: airlinePostMutation, isLoading: airlinePostLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Airline/Add", payload),
      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          // console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );

  // Update Mutation
  const { mutate: airlineUpdateMutation, isLoading: airlineUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Airline/Update", payload),
      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            setAirlineId("");
            refetch();
            reset();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          // console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!airlineId) {
      airlinePostMutation(data);
    } else {
      data["id"] = airlineId;
      airlineUpdateMutation(data);
    }
  };

  //search handler
  const searchHandler = () => {
    setAirlineSearch(searchRef.current.value);
  };

  // airline update handler
  const airlineUpdateHandler = (airline) => {
    console.log(airline);
    setAirlineId(airline?.id);
    setValue("airlineName", airline?.name);
    setValue("airlineCode", airline?.code);
    setFocus("airlineName");

    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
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
                {airlineId ? "Update" : "Add"} Airline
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
                          htmlFor="val-airlineName"
                        >
                          Airline Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-airlineName"
                            name="val-airlineName"
                            placeholder="Enter Airline Name"
                            {...register("airlineName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.airlineName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-airlineCode"
                        >
                          Airline Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-airlineCode"
                            name="val-airlineCode"
                            placeholder="Enter Airline Code"
                            {...register("airlineCode")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.airlineCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!airlineId ? (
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
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setAirlineId("");
                            }}
                            className="btn btn-danger"
                          >
                            Reset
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Airlines List</h4>
              <div className="d-flex gap-2 justify-content-end">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Search"
                  ref={searchRef}
                />
                <button
                  type="submit"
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
