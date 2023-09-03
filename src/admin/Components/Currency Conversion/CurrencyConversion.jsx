import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../Common/TableComponents/TableSearchBar";
import PageTitle from "../SharedLayouts/PageTitle";
import { notifySuccess } from "../SharedLayouts/Toaster";
import CurrenyConversionTable from "./CurrenyConversionTable";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";

const CurrencyConversion = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  const [singleCurrencyCon, setSingleCurrencyCon] = useState({});

  //getting currency conv data
  const {
    data: allCurrencyConversionData = {},
    isLoading: allCurrencyConversionLoading,
    refetch,
  } = useQuery(
    [
      `/api/CurrencyConversion/GetAll?CurrencyName=${searchParam}&PageNumber=${page}&PageSize=${size}`,
      searchParam,
      page,
      size,
    ],
    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
    },
  );

  //getting currencies for dropdown
  const { data: { data: currencies = [] } = {}, isLoading: currenciesLoading } =
    useQuery(["/api/Currency/DropdownForCurrencies"]);

  //currency conv create validation schema
  let currenciesData = currencies?.map((item = {}) => `${item?.id}`);

  const currencyConvSchema = yup
    .object({
      rate: yup
        .string()
        .test("greater then 0", "Enter number greater then 0", (value) => {
          return value > 0;
        })
        .matches(
          /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/,
          "Enter number in minimum decimal 2 digit and maximum 16 digit",
        ),
      fromCurrencyId: yup
        .mixed()
        .oneOf(currenciesData ?? [], "Choose a from currency")
        .required(),
      toCurrencyId: yup
        .mixed()
        .oneOf(currenciesData ?? [], "Choose a to currency")
        .required(),
    })
    .required();

  // currency conversion create mutation
  const { mutate: currencyConvAddMutate, isLoading: currencyConvLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.post("/api/CurrencyConversion/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          reset();
          refetch();
        },
        onError: handleOnErrorValidationMessage,
      },
    );

  // currency conversion update mutation
  const {
    mutate: currencyConversionUpdateMutate,
    isLoading: currencyConversionUpdateLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.put("/api/CurrencyConversion/Update", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        setSingleCurrencyCon({});
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage,
    },
  );

  // currency conversion submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(currencyConvSchema),
  });

  const onSubmit = (data) => {
    if (singleCurrencyCon?.id) {
      currencyConversionUpdateMutate({
        id: singleCurrencyCon?.id,
        fromCurrencyId: parseInt(data.fromCurrencyId),
        toCurrencyId: parseInt(data.toCurrencyId),
        rate: data.rate,
      });
    } else {
      currencyConvAddMutate(data);
    }
  };
  // currency conversion update handler
  const currencyConvUpdateHandler = (data) => {
    reset();
    setFormValues(data);
    setSingleCurrencyCon(data);
  };

  const setFormValues = (data) => {
    setValue("fromCurrencyId", `${data.fromCurrencyId}`);
    setValue("toCurrencyId", `${data.toCurrencyId}`);
    setValue("rate", `${data.rate}`);

    setFocus("rate");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Currency Conversion"
        motherMenu="Currency"
        pageContent="Currency Conversion"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {singleCurrencyCon?.id ? "Update" : "Add"} Currency Conversion
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-currency"
                        >
                          From Currency
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-currency"
                            name="val-from-currency"
                            disabled={!!singleCurrencyCon?.id}
                            {...register("fromCurrencyId")}
                          >
                            <option hidden>Please select from currency</option>
                            {currencies?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fromCurrencyId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-to-currency"
                        >
                          To Currency
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-to-currency"
                            name="val-to-currency"
                            disabled={!!singleCurrencyCon?.id}
                            {...register("toCurrencyId")}
                          >
                            <option hidden>Please select to currency</option>
                            {currencies?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.toCurrencyId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-rate"
                        >
                          Rate
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-rate"
                            name="val-rate"
                            placeholder="Enter conversion rate 0.00"
                            step="0.01"
                            {...register("rate")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.rate?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!singleCurrencyCon?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={currencyConvLoading}
                            >
                              {currencyConvLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={currencyConversionUpdateLoading}
                            >
                              {currencyConversionUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {singleCurrencyCon?.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleCurrencyCon);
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
                              setSingleCurrencyCon({});
                            }}
                            className="btn btn-danger"
                          >
                            {singleCurrencyCon?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Currency Conversions List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CurrenyConversionTable
                allCurrencyConversionData={allCurrencyConversionData}
                allCurrencyConversionLoading={allCurrencyConversionLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                currencyConvUpdateHandler={currencyConvUpdateHandler}
                refetch={refetch}
                reset={reset}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CurrencyConversion;
