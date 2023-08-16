import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../Common/TableComponents/TableSearchBar";
import PageTitle from "../SharedLayouts/PageTitle";
import { notifySuccess } from "../SharedLayouts/Toaster";
import SpecialCouponTable from "./SpecialCouponTable";

const SpecialCoupon = () => {
  const [specialCouponId, setSpecialCouponId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");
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
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      },
    }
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
        .matches(
          /^(?=.*\d)\d{0,16}(\.\d{1,2})?$/,
          "Enter number in maximum 16 digit and maximum decimal 2 digit"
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
            if (testContext.parent.validFrom > value) {
              return false;
            } else {
              return true;
            }
          }
        )
        .required("Valid To is required"),
      maximumUseLimit: yup.number().typeError("Maximum use limit is required"),
    })
    .required();

  // coupon create mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/SpecialCoupon/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        reset();
        refetch();
      },
      onError: handleOnErrorValidationMessage,
    }
  );
  // coupon update mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.put("/api/SpecialCoupon/Update", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setSpecialCouponId("");
        },
        onError: handleOnErrorValidationMessage,
      }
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
        id: specialCouponId,
        code: data.code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        validFrom: data.validFrom,
        validTo: data.validTo,
        maximumUseLimit: data.maximumUseLimit,
        isAllowWithCoupon: data.isAllowWithCoupon,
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
    setValue("maximumUseLimit", data?.maximumUseLimit);
    setValue("isAllowWithCoupon", data?.isAllowWithCoupon);
    setFocus("code");

    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const nowDateTime = new Date().toISOString().slice(0, 16);
  const validFromDateTime = watch("validFrom");

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Special Coupon"
        motherMenu="Special Coupon"
        pageContent="Special Coupon"
      />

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
                            <option value={""}>
                              Please Select Discount Type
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
                            min={nowDateTime}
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
                            min={validFromDateTime}
                            {...register("validTo")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.validTo?.message}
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
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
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
