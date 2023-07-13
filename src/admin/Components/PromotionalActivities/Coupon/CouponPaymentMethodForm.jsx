import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";

const CouponPaymentMethodForm = ({
  payLoad,
  setPayLoad,
  paymentMethodId,
  setPaymentMethodId,
  paymentMethodCardInformationId,
  setPaymentMethodCardInformationId,
  cardTypeId,
  setCardTypeId,
  brandTypeId,
  setBrandTypeId,
  CouponPaymentMethodFormSubmit,
  paymentMethodTypeData,
  paymentMethodTypeDetails,
  paymentMethodCardInforData,
  brandType,
  cardType,
}) => {
  console.log(payLoad);

  return (
    <div className="row">
      <div className="col-xl-12">
        <div className="row">
          <div className="col-xl-6">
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
                  name="paymentMethodId"
                  // {...register("paymentMethodId")}
                  onChange={(e) => setPaymentMethodId(e.target.value)}
                >
                  <option value={""} hidden>
                    Select one
                  </option>
                  {paymentMethodTypeData?.map(({ name = "", id = "" }) => (
                    <option value={id} key={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* Payment method card info input */}
            {Boolean(paymentMethodTypeDetails.isCard) && (
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-payment-method-card-id"
                >
                  Payment Card
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-payment-method-card-id"
                    name="paymentMethodCardInformationId"
                    //   {...register("paymentMethodCardInformationId")}
                    onChange={(e) =>
                      setPaymentMethodCardInformationId(e.target.value)
                    }
                  >
                    <option value={""} hidden>
                      Select one
                    </option>
                    {paymentMethodCardInforData?.map(
                      ({ name = "", id = "" }) => (
                        <option value={id} key={id}>
                          {name}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
            )}
            {/* brand type input */}
            {Boolean(paymentMethodTypeDetails.isCard) && (
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-brand-type-id"
                >
                  Brand Type
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-brand-type-id"
                    name="brandType"
                    //   {...register("brandType")}
                    onChange={(e) => setBrandTypeId(e.target.value)}
                  >
                    <option value={""} hidden>
                      Select one
                    </option>
                    {brandType?.map(({ name = "", id = "" }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            {/* card type input */}
            {Boolean(paymentMethodTypeDetails.isCard) && (
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-card-type-id"
                >
                  Card Type
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <select
                    className="form-select"
                    id="val-card-type-id"
                    name="cardType"
                    //   {...register("cardType")}
                    onChange={(e) => setCardTypeId(e.target.value)}
                  >
                    <option value={""} hidden>
                      Select one
                    </option>
                    {cardType?.map(({ name = "", id = "" }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
          <div className="col-xl-4">
            <button
              type="button"
              className="btn btn-primary"
              onClick={CouponPaymentMethodFormSubmit}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CouponPaymentMethodForm;
