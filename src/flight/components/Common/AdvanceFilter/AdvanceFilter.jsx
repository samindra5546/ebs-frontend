import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Select from "react-select";
import useFlightCreate from "../../../hooks/useFlightCreate";

const AdvanceFilter = ({ show }) => {
  //.........getting Flight Type data.........//
  const { data: { data: flightTypesData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFlightTypes",
  ]);

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForSuppliers",
  ]);

  const filter_schema = yup.object({
    fromDate: yup.string().trim().required("From date is required"),
    toDate: yup.string().trim().required("To date is required"),
  });

  //  Hook form for  validation  and  form  handling //
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(filter_schema),
  });

  //onSubmit
  const onSubmit = (data) => {
    const {
      fromDate = "",
      toDate = "",
      tripTypeIds = [],
      flightTypeIds = [],
      airlinesIds = [],
      filterTypeId = null,
    } = data;

    const payload = {
      pageNumber: 1,
      pageSize: 1,
      fromDate,
      toDate,
      tripTypeIds: tripTypeIds.map((item) => item.id),
      flightTypeIds: flightTypeIds.map((item) => item.id),
      filterTypeId: filterTypeId ? parseInt(filterTypeId) : null,
      airlineIds: airlinesIds.map((item) => item.id),
    };

    if (fromDate && toDate) {
      setDonwloadPayload(payload);
      filterDataMutate(payload);
    }
  };

  // POST search mutation
  const {
    mutate: filterDataMutate,
    isLoading: filterDataLoading,
    data: { data: filterData = {} } = {},
    reset: queryReset,
  } = useFlightCreate({
    endpoint: "/api/",
    onSuccess: () => {},
  });

  const fromDate = watch("fromDate");
  const toDate = watch("toDate");
  return (
    <>
      {" "}
      {show && (
        <div className="card">
          <div className="card-body">
            <div className="form-validation">
              <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {/* from date  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="fromDate"
                      >
                        Booking From Date
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="date"
                          className="form-control"
                          id="fromDate"
                          name="fromDate"
                          {...register("fromDate")}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.fromDate?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* To date  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="toDate "
                      >
                        Booking To Date
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="Date"
                          className="form-control"
                          id="toDate"
                          name="toDate"
                          {...register("toDate")}
                          min={fromDate}
                          disabled={!fromDate}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.toDate?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Booking ID*/}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-booking-id"
                      >
                        Booking ID
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-booking-id"
                          name="val-booking-id"
                          placeholder="Enter booking id"
                          disabled={!fromDate || !toDate}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Supplies   */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="supplier"
                      >
                        Supplier
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="supplier"
                          name="supplier"
                          {...register("supplier")}
                          disabled={!fromDate || !toDate}
                        >
                          <option value={""} hidden>
                            Select one
                          </option>
                          {suppliersData?.map(({ name = "", id = "" }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* Airline   PNR*/}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-airlines-pnr"
                      >
                        Airlines PNR
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-airlines-pnr"
                          name="val-airlines-pnr"
                          placeholder="Enter Airlines PNR"
                          disabled={!fromDate || !toDate}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Supplier PNR*/}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-supplier-pnr"
                      >
                        Supplier PNR
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-supplier-pnr"
                          name="val-supplier-pnr"
                          placeholder="Enter Supplier PNR"
                          disabled={!fromDate || !toDate}
                        />
                      </div>
                    </div>
                  </div>
                  {/* FlightType  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="flightType"
                      >
                        Flight Type
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="flightType"
                          name="flightType"
                          {...register("flightType")}
                          disabled={!fromDate || !toDate}
                        >
                          <option value={""} hidden>
                            Select one
                          </option>
                          {flightTypesData?.map(({ name = "", id = "" }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* action button  */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={filterDataLoading}
                      >
                        {filterDataLoading ? "Filtering..." : "Filter"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => {
                          queryReset();
                          reset();
                        }}
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdvanceFilter;
