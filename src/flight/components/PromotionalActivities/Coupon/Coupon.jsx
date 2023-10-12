import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { getCurrentDateTime } from "../../../../utilities/dateFormatter";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import useUrlPagination from "../../../hooks/useUrlPagination";
import PageTitle from "../../SharedLayouts/PageTitle";
import CouponTable from "./CouponTable";
import PaymentTable from "./PaymentTable";

const Coupon = () => {
  // coupon id setup
  const [couponForUpdate, setCouponForUpdate] = useState({});

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {},
  } = useQuery(
    [
      `/api/Coupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //.........getting discount Type data.........//
  const { data: { data: discountTypeData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);
  //.........getting discount Type data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    "/api/PaymentMethod/DropdownForPaymentMethods",
  ]);

  //discountType
  let discountType = discountTypeData?.map((item = {}) => `${item?.id}`);
  let paymentMethods = paymentMethodOptions?.map((item = {}) => `${item?.id}`);

  //coupon create validation schema
  const couponCreateSchema = yup.object({
    code: yup.string().trim().required("Code is required"),
    description: yup.string().trim().required("Description is required"),
    defaultPaymentMethodId: yup
      .mixed()
      .oneOf(paymentMethods ?? [], "Choose discount type")
      .required(),
    discountType: yup
      .mixed()
      .oneOf(discountType ?? [], "Choose discount type")
      .required(),
    discountValue: yup
      .string()
      .test("isValue", "Value type is not selected", (value, context) => {
        return !!context.parent.discountType;
      })
      .test(
        "greaterThanZero",
        "Min 1 digit, Max input value 100, after Decimal point 2 digits.",
        (value, context) => {
          // Check the condition based on type
          if (context.parent.discountType === "P") {
            return (
              parseInt(value) > 0 &&
              parseInt(value) <= 100 &&
              value.match(/^\d+(?:\.\d{1,2})?$/)
            );
          }
          return true;
        },
      )
      .test(
        "2DigitAndMax16Num",
        "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
        (value, context) => {
          // Check the condition based on type
          if (context.parent.discountType === "F") {
            return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
          }
          return true;
        },
      ),
    validFrom: yup.string().trim().required("Valid From is required"),
    validTo: yup
      .string()
      .trim()
      .required("Valid To is required")
      .test(
        "isLarger",
        "Valid To must be larger than Valid From",
        (value, testContext) => {
          if (testContext.parent.validFrom >= value) {
            return false;
          } else {
            return true;
          }
        },
      ),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: yup
            .string()
            .trim()
            .required("Payment Method is required"),
          isCardType: yup.string().notRequired(),
          paymentMethodCardInformationId: yup
            .string()
            .when("isCardType", (isCardType, schema) =>
              isCardType[0] === "true"
                ? schema.required("Payment Card is required")
                : schema.notRequired(),
            ),
          brandType: yup
            .string()
            .when("isCardType", (isCardType, schema) =>
              isCardType[0] === "true"
                ? schema.required("Brand is required")
                : schema.notRequired(),
            ),
          cardType: yup
            .string()
            .when("isCardType", (isCardType, schema) =>
              isCardType[0] === "true"
                ? schema.required("Card Type is required")
                : schema.notRequired(),
            ),
        }),
      )
      .required("Payment Method is required")
      .test(
        "uniquePaymentMethodIds",
        "Payment Methods must be unique when is not card type",
        (value = []) => {
          const paymentMethodIds = value.map(
            (item) =>
              `${item.paymentMethodId}-${
                item.paymentMethodCardInformationId ?? ""
              }-${item.brandType ?? ""}-${item.cardType ?? ""}`,
          );

          const uniquePaymentMethodIds = new Set(paymentMethodIds);
          if (uniquePaymentMethodIds.size !== paymentMethodIds.length) {
            return false;
          }

          return true;
        },
      ),
  });

  // coupon submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    watch,
    setFocus,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(couponCreateSchema),
    defaultValues: {
      couponPaymentMethods: [
        {
          paymentMethodId: "",
        },
      ],
    },
  });

  // form submit handler
  const onSubmit = (data) => {
    if (!couponForUpdate?.id) {
      couponCreateMutate(data);
    } else {
      updateCouponMutation(data);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useMutation(
      (payload) => mutationToaster(flightAPI.post("/api/Coupon/Add", payload)),
      {
        onSuccess: () => {
          refetch();
          reset();
        },
      },
    );

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/Coupon/Update", payload)),
      {
        onSuccess: () => {
          setCouponForUpdate({});
          refetch();
          reset();
        },
      },
    );

  const setFormValues = (data) => {
    setFocus("code");
    setValue("id", data?.id);
    setValue("code", data.code);
    setValue("discountType", `${data.discountType}`);
    setValue("discountValue", parseFloat(data.discountValue));
    setValue("isActive", data.isActive);
    setValue("defaultPaymentMethodId", `${data.defaultPaymentMethodId}`);
    // setValue("isApplyWithSpecialCoupon", data.isApplyWithSpecialCoupon);
    setValue("validFrom", data.validFrom);
    setValue("validTo", data.validTo);
    setValue("validTo", data.validTo);
    setValue("activationStart", data.activationStart);
    setValue("activationEnd", data.activationEnd);
    setValue("description", data.description);
    setValue("couponPaymentMethods", data.couponPaymentMethods);
    clearErrors();
  };

  const couponUpdateHandler = (row) => {
    setCouponForUpdate(row);
    setFormValues(row);

    setFocus("code");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const validFrom = watch("validFrom");
  const validTo = watch("validTo");
  const activationStart = watch("activationStart");

  return (
    <Fragment>
      <PageTitle activeMenu="Coupon" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {couponForUpdate?.id ? "Update" : "Create"} Coupon
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Code input */}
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
                            ref={inputFormRef}
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            placeholder="Enter coupon code"
                            {...register("code")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Discount type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discount-type-id"
                        >
                          Discount type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-discount-type-id"
                            name="discountType"
                            {...register("discountType")}
                          >
                            <option value={""} hidden>
                              Select one
                            </option>
                            {discountTypeData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Discount amount input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountValue"
                        >
                          Discount Amount
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="any"
                            className="form-control"
                            id="val-discountValue"
                            name="discountValue"
                            placeholder="Enter discount amount"
                            {...register("discountValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Discount type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-defaultPaymentMethodId-id"
                        >
                          Default Payment Method
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-defaultPaymentMethodId-id"
                            name="defaultPaymentMethodId"
                            {...register("defaultPaymentMethodId")}
                          >
                            <option value={""} hidden>
                              Select one
                            </option>
                            {paymentMethodOptions?.map(
                              ({ name = "", id = "" }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ),
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* isActrive input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                              {...register("isActive")}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isActive"
                            >
                              Active
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* valid from input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-validFrom"
                        >
                          Valid From
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            id="val-validFrom"
                            type="datetime-local"
                            min={
                              !couponForUpdate?.id
                                ? getCurrentDateTime()
                                : couponForUpdate?.validFrom
                            }
                            className="form-control"
                            {...register("validFrom")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.validFrom?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* valid To input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-validTo"
                        >
                          Valid To
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            id="val-validTo"
                            type="datetime-local"
                            disabled={!validFrom}
                            min={validFrom}
                            className="form-control"
                            {...register("validTo")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.validTo?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Activation start date input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-activationStart"
                        >
                          Activation Start
                        </label>
                        <div className="col-lg-6">
                          <input
                            id="val-activationStart"
                            type="datetime-local"
                            disabled={!validFrom || !validTo}
                            min={getCurrentDateTime()}
                            max={validTo}
                            className="form-control"
                            {...register("activationStart")}
                          />
                        </div>
                      </div>
                      {/* Activation end date input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-activationEnd"
                        >
                          Activation End
                        </label>
                        <div className="col-lg-6">
                          <input
                            id="val-activationEnd"
                            type="datetime-local"
                            disabled={
                              !validFrom || !validTo || !activationStart
                            }
                            min={activationStart}
                            max={validTo}
                            className="form-control"
                            {...register("activationEnd")}
                          />
                        </div>
                      </div>
                      {/* Description input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description"
                        >
                          Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-description"
                            name="val-description"
                            rows="6"
                            placeholder="Enter description"
                            {...register("description")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <hr />
                    <div>
                      <PaymentTable
                        paymentMethodTypeData={paymentMethodOptions}
                        control={control}
                        watch={watch}
                        setValue={setValue}
                      />
                      {errors && (
                        <p className="text-danger mb-4 mx-2">
                          {errors?.couponPaymentMethods?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-xl-12">
                      <div className="form-group mb-3  gap-2">
                        <div className="ms-auto d-flex gap-1">
                          {!couponForUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponCreateLoading}
                            >
                              {couponCreateLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCouponLoading}
                            >
                              {updateCouponLoading ? "Updating..." : "Update"}
                            </button>
                          )}

                          {couponForUpdate?.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(couponForUpdate);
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
                              setCouponForUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {couponForUpdate?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Coupons List</h4>
            </div>
            <div className="card-body">
              <CouponTable
                data={allCouponsData}
                dataLoading={allCouponsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={couponUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Coupon;
