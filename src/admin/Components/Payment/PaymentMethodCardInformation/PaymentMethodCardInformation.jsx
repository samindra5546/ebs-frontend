import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const PaymentMethodCardInformation = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [currencyName, setCurrencyName] = useState("");
  const [currencyUpdate, setCurrencyUpdate] = useState("");

  //getting currency data
  const {
    refetch,
    isLoading: currencyDataLoading,
    data: { data: currencyData = {} } = {},
  } = useQuery(
    [
      `/api/Currency/GetAll?Name=${currencyName}&PageNumber=${page}&PageSize=${size}`,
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
  const {
    mutate: paymentMethodCardInfoMutate,
    isLoading: paymentMethodCardInfoCreateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Currency/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message ?? "Something went wrong!");
      },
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
        onError: ({ response }) => {
          notifyError(response?.data?.message ?? "Something went wrong!");
        },
      }
    );

  // payment method card info validation schema
  const paymentMethodCardInfoSchema = yup
    .object()
    .shape({
      name: yup.string().required("Name is required"),
      paymentMethodId: yup.string().required("Choose payment method"),
      channel: yup
        .string()
        .test("channel", "Channel number must be greater then 0 ", (value) => {
          return parseInt(value) > 0;
        })
        .required("Channel number required"),
    })
    .required();

  // payment method card info submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(paymentMethodCardInfoSchema),
  });

  const formSubmitHandler = (data) => {
    if (!currencyUpdate?.id) {
      paymentMethodCardInfoMutate({ ...data });
    } else {
      updateCurrencyMutation({
        ...currencyUpdate,
        ...data,
      });
    }
  };

  //search handler
  const searchHandler = () => {
    setCurrencyName(searchRef.current.value);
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
      <PageTitle
        activeMenu="Payment method card information"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!currencyUpdate?.id ? "Update" : "Create"} Payment Card info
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

                      {/* Payment method input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-payment-method-id"
                        >
                          Payment method
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-payment-method-id"
                            name="val-payment-method-id"
                            {...register("paymentMethodId")}
                          >
                            <option value={""} hidden>
                              Select one
                            </option>
                            {countryData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.paymentMethodId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* channel  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-channel"
                        >
                          Channel
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-channel"
                            name="val-channel"
                            placeholder="Enter channel number"
                            {...register("channel")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.channel?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* payment method card default Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-default"
                        >
                          Default
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="default"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register("isDefault")}
                            />
                            <label
                              htmlFor="default"
                              className="form-check-label"
                            >
                              Is Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isDefault?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* payment method card Status  */}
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
                              disabled={paymentMethodCardInfoCreateLoading}
                            >
                              {paymentMethodCardInfoCreateLoading
                                ? `Saving...`
                                : "Save"}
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
            {/* <div className="card-body">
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
            </div> */}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethodCardInformation;
