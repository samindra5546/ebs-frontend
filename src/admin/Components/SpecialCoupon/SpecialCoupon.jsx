import React, { Fragment, useRef, useState } from "react";
import SpecialCouponTable from "./SpecialCouponTable";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import PageTitle from "../SharedLayouts/PageTitle";
import Select from "react-select";

const SpecialCoupon = () => {
  const [specialCouponId, setSpecialCouponId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [couponCode, setCouponCode] = useState("");
  const [singleSpecialCoupon, setSingleCoupon] = useState({});
  const [allCoupons, setAllCoupons] = useState([]);

  //getting all coupons data
  const { isLoading: allCouponsLoading, refetch } = useQuery(
    [
      `/api/Coupon/GetAll?CouponCode=${couponCode}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllCoupons(res);
        } else {
          setCouponCode("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      },
    }
  );

  //getting payment method type
  const {
    isLoading: allPaymentMethodTypeLoading,
    data: { data: paymentMethodType = [] } = {},
  } = useQuery(
    [`/api/Role/DropdownForPaymentMethodType`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        if (!res.isSuccess) {
          //   setAllRoles(res);
          // } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      },
    }
  );

  //coupon create validation schema
  const couponCreateSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required("Code is required")
        .max(200, "Coupon code can not be more than 200 characters"),
      discountType: yup.string().trim().required("Discount Type is required"),
      discountAmount: yup
        .string()
        .trim()
        .required("Discount Amount is required"),
      validFrom: yup.string().trim().required("Valid From is required"),
      validTo: yup.string().trim().required("Valid To is required"),
      maxLimit: yup.string().trim().required("Maximum use limit is required"),
    })
    .required();

  // coupon create mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Coupon/Add", payload),

    {
      onSuccess: (response) => {
        if (response.data.isSuccess) {
          notifySuccess(response.data.message);
          reset();
          refetch();
        } else if (!response.data.isSuccess) {
          notifyError(response.data.message);
        }
      },
      onError: (errors) => {
        console.log("error", errors);
        notifyError(errors.message);
      },
    }
  );
  // coupon update mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Coupon/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setSpecialCouponId("");
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          notifyError(errors.message);
        },
      }
    );

  // coupon submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(couponCreateSchema),
  });

  const onSubmit = (data) => {
    console.log(data);
    if (specialCouponId) {
      couponUpdateMutate({
        id: specialCouponId,
        userName: data.userName,
        emailId: data.emailId,
        roleId: data.roleId,
        isActive: data.isActive,
        isSuperAdmin: data.isSuperAdmin,
      });
    } else {
      couponAddMutate(data);
    }
  };
  // coupon update handler
  const couponUpdateHandler = (id) => {
    reset();
    setSpecialCouponId(id);
  };
  // getting single coupon
  const { isLoading: singleCouponLoading } = useQuery(
    [`/api/Coupon/Get?CouponId=${specialCouponId}`, specialCouponId],

    {
      enabled: !!specialCouponId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("userName", res.data.userName);
          setValue("emailId", res.data.emailId);
          setValue("roleId", `${res.data.roleId}`);
          setValue("isActive", res.data.isActive);
          setValue("isSuperAdmin", res.data.isSuperAdmin);
          setSingleCoupon(res.data);
          setFocus("code");
          window.scrollTo({
            behavior: "smooth",
            top: inputFormRef.current?.offsetTop,
          });
        } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      },
    }
  );

  //search handler
  const searchHandler = () => {
    setCouponCode(searchRef.current.value);
  };
  return (
    <Fragment>
      <PageTitle
        activeMenu="Special Coupon"
        motherMenu="Special Coupon"
        pageContent="Special Coupon"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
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

                            <option value={"F"}>Fixed</option>
                            <option value={"P"}>Percentage</option>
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
                            type="text"
                            className="form-control"
                            id="val-discountAmount"
                            name="val-discountAmount"
                            placeholder="Enter discount amount"
                            {...register("discountAmount")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountAmount?.message}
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
                            type="text"
                            className="form-control"
                            id="val-max-limit"
                            name="val-max-limit"
                            placeholder="Enter maximum use limit"
                            {...register("maxLimit")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.maxLimit?.message}
                            </p>
                          )}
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
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSpecialCouponId("");
                            }}
                            className="btn btn-danger"
                          >
                            Reset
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
              <div className="d-flex gap-2 justify-content-end">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Search"
                  ref={searchRef}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  onClick={() => searchHandler()}
                >
                  Search
                </button>
              </div>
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
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialCoupon;
