import { useQuery } from "@tanstack/react-query";
import React from "react";
import { Controller } from "react-hook-form";

const DynamicMarkupInputExtras = ({ control }) => {
  const { data: { data: calculationTypeOptions = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);
  return (
    <div className="row">
      <div className="col-lg-6">
        {/* Discount type input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-markupType">
            Markup Type
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="markupType"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Markup Type is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <select
                      className="form-select"
                      id="val-markupType"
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

        {/* Discount amount input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-markupValue">
            Markup Value
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="markupValue"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Markup Value is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="number"
                      className="form-control"
                      id="val-markupValue"
                      placeholder="Enter markup amount"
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

      <div className="col-lg-6">
        {/* Discount type input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-discountType">
            Discount Type
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="discountType"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Discount Type is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <select
                      className="form-select"
                      id="val-discountType"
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

        {/* Discount amount input */}
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-discountValue"
          >
            Discount Value
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="discountValue"
              defaultValue={""}
              rules={{
                required: {
                  value: true,
                  message: "Discount Value is required",
                },
              }}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="number"
                      className="form-control"
                      id="val-discountValue"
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

export default DynamicMarkupInputExtras;
