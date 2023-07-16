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
import CountryTable from "./CountryTable";

const Country = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [countryName, setCountryName] = useState("");
  const [countryUpdate, setCountryUpdate] = useState("");

  //getting country data
  const {
    refetch,
    isLoading: countryDataLoading,
    data: { data: countryData = {} } = {},
  } = useQuery(
    [
      `/api/Country/GetAll?Name=${countryName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );

  // Add Mutation
  const { mutate: addCountryMutation, isLoading: addCountryLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Country/Add", payload),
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
  const { mutate: updateCountryMutation, isLoading: updateCountryLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Country/Update", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data.message);
          setCountryUpdate(null);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Country validation schema
  const countrySchema = yup
    .object({
      name: yup
        .string()
        .required("Country Name is required")
        .max(200, "Country Name should not be more than 200 characters")
        .matches(
          /^[a-zA-Z\s]+$/,
          "Country Name should not contain special characters or numbers"
        ),
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(countrySchema),
  });

  const formSubmitHandler = (data) => {
    if (!countryUpdate?.id) {
      addCountryMutation({ ...data });
    } else {
      updateCountryMutation({
        ...countryUpdate,
        ...data,
      });
    }
  };

  //search handler
  const searchHandler = () => {
    setCountryName(searchRef.current.value);
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setCountryName("");
    searchRef.current.value = "";
  };

  const setFormValues = (data) => {
    setValue("name", data?.name);
  };

  const selectForUpdateHandler = (data) => {
    setCountryUpdate(data);
    setFormValues(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Country" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!countryUpdate?.id ? "Update" : "Add"} Country
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!countryUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addCountryLoading}
                            >
                              {addCountryLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCountryLoading}
                            >
                              {updateCountryLoading ? "Updating..." : "Update"}
                            </button>
                          )}

                          {countryUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormValues(countryUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCountryUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {countryUpdate?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">Country List</h4>
              <div className="col-lg-4 d-flex gap-2 justify-content-end">
                <div className="input-group transparent-append mb-2">
                  <input
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                    onKeyDown={handleKeyDown}
                  />

                  {!!countryName && (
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
              <CountryTable
                data={countryData}
                dataLoading={countryDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={selectForUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Country;
