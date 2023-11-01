import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import {
  getCurrentDateTime,
  prettyDateTime,
} from "../../../../utilities/dateFormatter";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import useUrlPagination from "../../../hooks/useUrlPagination";
import DatePickerController from "../../Common/FormComponents/DatePickerController";
import PageTitle from "../../SharedLayouts/PageTitle";
import CouponTable from "./CouponTable";
import PaymentTable from "./PaymentTable";

const Coupon = () => {
  // coupon id setup
  const [couponForUpdate, setCouponForUpdate] = useState({});
  const [couponId, setCouponId] = useState("");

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
  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    "/api/PaymentMethod/DropdownForPaymentMethods",
  ]);

  //.........getting fligh types  data.........//
  const { data: { data: flighTypes = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForFlightTypes",
  ]);

  //discountType
  let discountType = discountTypeData?.map((item = {}) => item?.id);
  let paymentMethods = paymentMethodOptions?.map((item = {}) => item?.id);
  let flighTypesId = flighTypes?.map((item = {}) => item?.id);

  //coupon create validation schema
  const couponCreateSchema = yup.object({
    code: yup
      .string()
      .trim()
      .required("Code is required")
      .min(6, "Coupon code can not be less than 6 characters")
      .max(200, "Coupon code can not be more than 200 characters"),
    description: yup.string().trim().required("Description is required"),
    defaultPaymentMethodId: yup
      .number()
      .typeError("Must be a number type")
      .required("The field cannot be left blank.")
      .oneOf(paymentMethods ?? [], "Must choose one option"),
    flightType: yup
      .number()
      .typeError("Must be a number type")
      .required("The field cannot be left blank.")
      .oneOf(flighTypesId ?? [], "Must choose one option"),
    discountType: yup
      .string()
      .required("The field cannot be left blank.")
      .oneOf(discountType ?? [], "Must choose one option"),
    discountValue: yup
      .string()
      .test("isValue", "Value type is not valid", (value, context) => {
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
    validFrom: yup.date().required("Valid From is required"),
    validTo: yup
      .date()
      .required("Valid To is required")
      .min(
        yup.ref("validFrom"),
        ({ min }) => `Date needs to be after ${prettyDateTime(min, true)}!!`,
      ),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: yup.number().required(),
          isCardType: yup.bool().notRequired(),
          couponBankBinInfos: yup
            .array()
            .when("isCardType", (value, schema) => {
              return value[0]
                ? schema.min(1, " Please select at least one bin to proceed")
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: yup.number(),
              }),
            ),
        }),
      )
      .required("Payment Method is required"),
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
    if (!couponId) {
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

  //.........getting single coupon data.........//
  const { data: { data: couponData = {} } = {}, isLoading: couponDataLoading } =
    useQuery([`/api/Coupon/Get/${couponId}`, couponId], {
      enabled: !!couponId,
      onSuccess: (data) => {
        setFormValues(data.data);
      },
    });

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForBankBinInfo",
  ]);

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
    setValue("flightType", data.flightType);
    setValue("description", data.description);
    setValue(
      "couponPaymentMethods",
      data.couponPaymentMethods.map((item) => {
        return {
          ...item,
          couponBankBinInfos: item.couponBankBinInfos.map((bin) => {
            return paymentMethodBankInfo.find(
              (item) => item.id === bin.bankBinInfoId,
            );
          }),
        };
      }),
    );
    clearErrors();
    setFocus("code");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const couponUpdateHandler = (id) => {
    setCouponId(id);
  };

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
                      {/* payment method type input */}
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
                            <option value={0} hidden>
                              Select one
                            </option>
                            {paymentMethodOptions?.map(
                              ({ name = "", id = 0 }) => (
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
                      {/* Flight type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-flightType-id"
                        >
                          Flight type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-flightType-id"
                            name="flightType"
                            {...register("flightType")}
                          >
                            <option value={0} hidden>
                              Select one
                            </option>
                            {flighTypes?.map(({ name = "", id = 0 }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.flightType?.message}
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
                          <DatePickerController
                            id="val-validFrom"
                            name={"validFrom"}
                            control={control}
                            min={
                              !couponForUpdate?.id
                                ? getCurrentDateTime()
                                : couponForUpdate?.validFrom
                            }
                          />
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
                          <DatePickerController
                            id="val-validTo"
                            name={"validTo"}
                            control={control}
                            min={watch("validFrom") || getCurrentDateTime()}
                          />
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
                          <DatePickerController
                            id="val-activationStart"
                            name={"activationStart"}
                            control={control}
                            min={getCurrentDateTime()}
                            max={watch("validFrom")}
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
                          <DatePickerController
                            id="val-activationEnd"
                            name={"activationEnd"}
                            control={control}
                            min={
                              watch("activationStart") || getCurrentDateTime()
                            }
                            max={watch("validTo")}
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

                    <div>
                      <hr />
                    </div>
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
