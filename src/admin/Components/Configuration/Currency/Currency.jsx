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
import CurrencyTable from "./CurrencyTable";

const Currency = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [searchParam, setSearchParam] = useState("");
  const [currencyUpdate, setCurrencyUpdate] = useState("");

  //getting currency data
  const {
    refetch,
    isLoading: currencyDataLoading,
    data: { data: currencyData = {} } = {},
  } = useQuery(
    [
      `/api/Currency/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );

  //getting currency data
  const { data: { data: countryData = [] } = {} } = useQuery(
    ["/api/Country/DropdownForCountries"],
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    }
  );

  // Add Mutation
  const { mutate: addCurrencyMutation, isLoading: addCurrencyLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Currency/Add", payload),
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
  const { mutate: updateCurrencyMutation, isLoading: updateCurrencyLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Currency/Update", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data.message);
          setCurrencyUpdate(null);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Currency validation schema
  const currencySchema = yup
    .object({
      name: yup
        .string()
        .required("Name is required")
        .max(200, "Name should not be more than 200 characters"),
      countryId: yup.string().required("Country is required"),
      code: yup
        .string()
        .required("Code is required")
        .max(50, "Code should not be more than 50 characters"),
      symbol: yup
        .string()
        .required("Symbol is required")
        .max(20, "Symbol should not be more than 20 characters"),
      isActive: yup.boolean().required("Status is required"),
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
    resolver: yupResolver(currencySchema),
  });

  const formSubmitHandler = (data) => {
    if (!currencyUpdate?.id) {
      addCurrencyMutation({ ...data });
    } else {
      updateCurrencyMutation({
        ...currencyUpdate,
        ...data,
      });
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

  const setFormData = (data) => {
    setValue("name", data?.name);
    setValue("countryId", data?.countryId);
    setValue("code", data?.code);
    setValue("symbol", data?.symbol);
    setValue("isActive", data?.isActive);
  };

  const selectForUpdateHandler = (data) => {
    setCurrencyUpdate(data);
    setFormData(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Currency" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!currencyUpdate?.id ? "Update" : "Add"} Currency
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
                            maxLength={200}
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* code input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-code"
                        >
                          Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            maxLength={50}
                            placeholder="Enter Code"
                            {...register("code")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* country input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-countryId"
                        >
                          Country
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-countryId"
                            name="val-countryId"
                            {...register("countryId")}
                          >
                            <option value={""} hidden>
                              Please select country
                            </option>
                            {countryData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.countryId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* symbol input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-symbol"
                        >
                          Symbol
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-symbol"
                            maxLength={20}
                            name="val-symbol"
                            placeholder="Enter symbol"
                            {...register("symbol")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.symbol?.message}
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
                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!currencyUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addCurrencyLoading}
                            >
                              {addCurrencyLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCurrencyLoading}
                            >
                              {updateCurrencyLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {currencyUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormData(currencyUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCurrencyUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {currencyUpdate?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">Currency List</h4>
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
              <CurrencyTable
                data={currencyData}
                dataLoading={currencyDataLoading}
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

export default Currency;
