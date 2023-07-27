import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Controller } from "react-hook-form";

const DynamicSupplierCommisionInputExtras = ({ control }) => {
  const { data: { data: calculationTypeOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  return (
    <div className="row">
      <div className="col-lg-6">
        {/* commission type input */}
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-supplierCommissionType"
          >
            Commission Type
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="commissionType"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Commission Type is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <select
                      className="form-select"
                      id="val-supplierCommissionType"
                      {...field}
                    >
                      <option value={""} hidden>
                        Select one
                      </option>
                      {calculationTypeOptions?.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                );
              }}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-6">
        {/* Discount amount input */}
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-commissionValue"
          >
            Commission Value
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="commissionValue"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Commission Value is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="number"
                      className="form-control"
                      id="val-commissionValue"
                      placeholder="Enter discount amount"
                      {...field}
                    />
                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                );
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicSupplierCommisionInputExtras;
