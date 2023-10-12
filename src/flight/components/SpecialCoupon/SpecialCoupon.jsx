import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import flightAPI from "../../helpers/flightAPI";
import mutationToaster from "../../helpers/mutationToaster";
import useUrlPagination from "../../hooks/useUrlPagination";
import TableSearchBar from "../Common/TableComponents/TableSearchBar";
import PageTitle from "../SharedLayouts/PageTitle";
import SpecialCouponTable from "./SpecialCouponTable";
import { getCurrentDateTime } from "../../../utilities/dateFormatter";

const SpecialCoupon = () => {
  const [specialCouponId, setSpecialCouponId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSpecialCoupon, setSingleCoupon] = useState({});

  //getting all coupons data
  const {
    data: allCoupons,
    isLoading: allCouponsLoading,
    refetch,
  } = useQuery(
    [
      `/api/SpecialCoupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //.........getting Type data.........//
  const { data: { data: type = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  let typeData = type?.map((item = {}) => `${item?.id}`);

  //coupon create validation schema
  const couponCreateSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required("Code is required")
        .max(200, "Coupon code can not be more than 200 characters"),
      discountType: yup
        .mixed()
        .oneOf(typeData ?? [], "Discount Type is required")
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
        )
        .required("Valid To is required"),
      maximumUseLimit: yup.number().typeError("Maximum use limit is required"),
    })
    .required();

  // coupon create mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.post("/api/SpecialCoupon/Add", payload)),
    {
      onSuccess: () => {
        reset();
        refetch();
      },
    },
  );
  // coupon update mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/SpecialCoupon/Update", payload)),
      {
        onSuccess: () => {
          refetch();
          reset();
          setSpecialCouponId("");
        },
      },
    );

  // coupon submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(couponCreateSchema),
  });

  const onSubmit = (data) => {
    if (specialCouponId) {
      couponUpdateMutate({
        ...data,
        id: specialCouponId,
      });
    } else {
      couponAddMutate(data);
    }
  };
  // coupon update handler
  const couponUpdateHandler = (data) => {
    setSpecialCouponId(data?.id);
    setFormValues(data);
    setSingleCoupon(data);
  };

  const setFormValues = (data) => {
    clearErrors();
    setValue("code", data?.code);
    setValue("discountType", `${data?.discountType}`);
    setValue("discountValue", data?.discountValue);
    setValue("validFrom", data?.validFrom);
    setValue("validTo", data?.validTo);
    setValue("activationStart", data.activationStart);
    setValue("activationEnd", data.activationEnd);
    setValue("maximumUseLimit", data?.maximumUseLimit);
    setValue("isAllowWithCoupon", data?.isAllowWithCoupon);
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
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Special Coupon" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {specialCouponId ? "Update" : "Add"} Special Coupon
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          Discount Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-discountType"
                            name="val-discountType"
                            defaultValue={""}
                            {...register("discountType")}
                          >
                            <option value={""} hidden>
                              Select Discount Type
                            </option>

                            {type?.map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Discount Amount
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="any"
                            className="form-control"
                            id="val-discountAmount"
                            name="val-discountAmount"
                            placeholder="Enter discount value"
                            {...register("discountValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-max-limit"
                        >
                          Maximum Use Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="number"
                            className="form-control"
                            id="val-max-limit"
                            name="val-max-limit"
                            placeholder="Enter maximum use limit"
                            {...register("maximumUseLimit")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.maximumUseLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* specialCoupon Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive"
                        >
                          Coupon Allow
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isAllowWithCoupon"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              defaultChecked={true}
                              {...register("isAllowWithCoupon")}
                            />
                            <label
                              htmlFor="isAllowWithCoupon"
                              className="form-check-label"
                            >
                              Yes
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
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
                              !singleSpecialCoupon?.id
                                ? getCurrentDateTime()
                                : singleSpecialCoupon?.validFrom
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
                      {/* Valid to date input */}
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
                            className="form-control"
                            disabled={!validFrom}
                            min={validFrom}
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
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!specialCouponId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponLoading}
                            >
                              {couponLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponUpdateLoading}
                            >
                              {couponUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {specialCouponId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleSpecialCoupon);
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
                              setSpecialCouponId("");
                              setSingleCoupon(null);
                            }}
                            className="btn btn-danger"
                          >
                            {specialCouponId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Special Coupons List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialCouponTable
                allCoupons={allCoupons}
                allCouponsLoading={allCouponsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                couponUpdateHandler={couponUpdateHandler}
                refetch={refetch}
                reset={reset}
                setSpecialCouponId={setSpecialCouponId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialCoupon;
