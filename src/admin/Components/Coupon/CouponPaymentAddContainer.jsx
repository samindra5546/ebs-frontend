import React from "react";
import CouponPaymentMethodTable from "./CouponPaymentMethodTable";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const CouponPaymentAddContainer = () => {
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [couponPaymentMethods, setCouponPaymentMethods] = useState([
    {
      paymentMethodId: null,
      paymentMethodCardInformationId: null,
      cardType: null,
      brandType: null,
    },
  ]);
  console.log(couponPaymentMethods);
  //.........getting  payment Method Type data.........//
  const { data: { data: paymentMethodTypeData = [] } = {} } = useQuery([
    "/api/PaymentMethod/DropdownForPaymentMethods",
  ]);

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/PaymentMethod/Get/${paymentMethodId}`, paymentMethodId],
    { cacheTime: 0, enabled: !!paymentMethodId }
  );

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodCardInforData = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentMethods?paymentMethodId=${paymentMethodId}`,
      paymentMethodId,
    ],
    {
      cacheTime: 0,
      enabled: !!paymentMethodId && !!paymentMethodTypeDetails?.isCard,
      onError: ({ response }) => {
        notifyError(response.data.message ?? "Something went wrong!");
      },
    }
  );

  //paymentMethodType
  let paymentMethodType = paymentMethodTypeData?.map(
    (item = {}) => `${item?.id}`
  );

  //.........getting brandType data.........//
  const { data: { data: brandType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForBrandTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //.........getting cardType data.........//
  const { data: { data: cardType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForCardTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //paymentMethodCardInfor
  let paymentMethodCardInfor = paymentMethodCardInforData?.map(
    (item = {}) => `${item?.id}`
  );

  //brandTypeData
  let brandTypeData = brandType?.map((item = {}) => `${item?.id}`);

  //cardTypeData
  let cardTypeData = cardType?.map((item = {}) => `${item?.id}`);
  //coupon Payment all card info Add Schema validation schema
  const couponPaymentAddSchema = yup.object({
    paymentMethodId: yup
      .mixed()
      .oneOf(paymentMethodType ?? [], "Choose a payment method")
      .required(),
    paymentMethodCardInformationId: yup
      .mixed()
      .oneOf(paymentMethodCardInfor ?? [], "Choose a payment Card"),
    cardType: yup.mixed().oneOf(cardTypeData ?? [], "Choose a Card type"),
    brandType: yup.mixed().oneOf(brandTypeData ?? [], "Choose a Brand type"),
  });

  // coupon submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(couponPaymentAddSchema),
  });

  const onSubmit = (data) => {
    console.log(data);
  };
  return (
    <div className="row">
      <div className="col-xl-12">
        <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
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
                    {...register("paymentMethodId")}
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
                  {errors && (
                    <p className="text-danger m-0">
                      {errors?.paymentMethodId?.message}
                    </p>
                  )}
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
                      {...register("paymentMethodCardInformationId")}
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
                    {errors && (
                      <p className="text-danger m-0">
                        {errors?.paymentMethodCardInformationId?.message}
                      </p>
                    )}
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
                      {...register("brandType")}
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
                    {errors && (
                      <p className="text-danger m-0">
                        {errors?.brandType?.message}
                      </p>
                    )}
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
                      {...register("cardType")}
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
                    {errors && (
                      <p className="text-danger m-0">
                        {errors?.cardType?.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="col-xl-4">
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </div>
        </form>
      </div>
      <div className="col-xl-12">
        <CouponPaymentMethodTable />
      </div>
    </div>
  );
};

export default CouponPaymentAddContainer;
