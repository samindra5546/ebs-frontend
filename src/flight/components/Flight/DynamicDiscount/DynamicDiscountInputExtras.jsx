import React from 'react';
import { Controller } from 'react-hook-form';

const DynamicDiscountInputExtras = ({ control }) => {
  return (
    <div className="row">
      <div className="col-lg-6">
        {/* Discount type input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-discountRate">
            Discount Rate (%)
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="discountRate"
              defaultValue={''}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      id="val-discountRate"
                      name="discountRate"
                      placeholder="Enter discount rate"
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
        {/* Discount amount input */}
        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-maximumDiscountAmount">
            Max Discount Amount
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="maximumDiscountAmount"
              defaultValue={''}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      id="val-maximumDiscountAmount"
                      name="maximumDiscountAmount"
                      placeholder="Enter maximum discount amount"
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
        {/* Blog Resource Path input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-resourcePath">
            Blog Resource Path
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="resourcePath"
              defaultValue={''}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      className="form-control"
                      id="val-resourcePath"
                      placeholder="Enter Blog Resource Path"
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
        {/* External Link input */}
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-externalLink">
            External Link
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="externalLink"
              defaultValue={''}
              render={({ field, fieldState: { error } }) => {
                return (
                  <>
                    <input
                      className="form-control"
                      id="val-externalLink"
                      placeholder="Enter External Link"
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

export default DynamicDiscountInputExtras;
