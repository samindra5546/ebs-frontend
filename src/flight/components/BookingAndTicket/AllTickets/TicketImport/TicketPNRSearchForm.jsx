import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";

const TicketPNRSearchForm = ({ setSearchBody, isDisabled }) => {
  const { data: { data: suppliers = [] } = {} } = useQuery([
    "/api/Supplier/DropdownForSuppliers",
  ]);
  //branch create validation schema
  let supplierIds = suppliers?.map(({ id = 0 }) => id);
  const ticketInfoQuery_schema = yup
    .object({
      SupplierPnr: yup.string().trim().required(),
      AirlineCode: yup.string().trim().notRequired(),
      SupplierId: yup
        .number()
        .typeError()
        .oneOf(supplierIds ?? []),
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: "all",
    resolver: yupResolver(ticketInfoQuery_schema),
  });

  const handleSearchSubmit = (data) => {
    setSearchBody(data);
  };

  return (
    <form onSubmit={handleSubmit(handleSearchSubmit)} className="row">
      <div className="col-md-3">
        <Controller
          control={control}
          name="SupplierPnr"
          defaultValue=""
          render={({ field, fieldState: { error } }) => (
            <div className="form-group row">
              <label
                className={`col-lg-6 col-form-label ${
                  error ? "text-danger" : ""
                }`}
                htmlFor="val-Supplier"
              >
                Supplier PNR
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className={`form-control  ${error ? "border-danger" : ""}`}
                  id="val-Supplier"
                  name="val-Supplier"
                  {...field}
                />
              </div>
            </div>
          )}
        />
      </div>
      <div className="col-md-3">
        <Controller
          control={control}
          name="SupplierId"
          defaultValue={""}
          render={({ field, fieldState: { error } }) => (
            <div className="form-group mb-3 row">
              <label
                className={`col-lg-4 col-form-label ${
                  error ? "text-danger" : ""
                }`}
                htmlFor="val-Supplier"
              >
                Supplier
              </label>
              <div className="col-lg-8">
                <select
                  className={`form-select  ${error ? "border-danger" : ""}`}
                  id="val-Supplier"
                  name="val-Supplier"
                  {...field}
                >
                  <option value={""} hidden>
                    Select Supplier
                  </option>
                  {suppliers?.map((supplier) => (
                    <option key={supplier?.id} value={supplier?.id}>
                      {supplier?.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        />
      </div>
      <div className="col-md-3">
        <Controller
          control={control}
          name="AirlineCode"
          defaultValue=""
          render={({ field, fieldState: { error } }) => (
            <div className="form-group row">
              <label
                className={`col-lg-3 col-form-label ${
                  error ? "text-danger" : ""
                }`}
                htmlFor="val-Airline"
              >
                Airline
              </label>
              <div className="col-lg-9">
                <input
                  type="text"
                  className={`form-control  ${error ? "border-danger" : ""}`}
                  id="val-Airline"
                  name="val-Airline"
                  {...field}
                />
              </div>
            </div>
          )}
        />
      </div>
      <div className="col-md-3">
        <div className="d-flex gap-2 justify-content-end">
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isDisabled}
          >
            {isDisabled ? "Searching" : "Search"}
          </button>
          <button
            type="button"
            className="btn btn-warning"
            onClick={() => {
              reset();
              setSearchBody({});
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
};

export default TicketPNRSearchForm;
