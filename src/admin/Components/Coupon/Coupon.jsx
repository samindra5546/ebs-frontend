import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import PageTitle from "../SharedLayouts/PageTitle";
import CouponTable from "./CouponTable";
import Select from "react-select";

const options = [
  { value: "1", label: "One" },
  { value: "2", label: "Two" },
  { value: "3", label: "Three" },
];

const Coupon = () => {
  const [couponId, setCouponId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [couponCode, setCouponCode] = useState("");
  const [singleCoupon, setSingleCoupon] = useState({});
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
      code: yup.string().required("Code is required"),
      paymentMethodId: yup.string().required("Payment Method Id is required"),
      emailId: yup
        .string()
        .email("Must enter valid email")
        .required("Email is required"),
      discountType: yup.string().required("Discount Type is required"),
      discountAmount: yup.string().required("Discount Amount is required"),
      description: yup.string().required("Description is required"),
      validFrom: yup.string().required("Valid From is required"),
      validTo: yup.string().required("Valid To is required"),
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
            setCouponId("");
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
    if (couponId) {
      couponUpdateMutate({
        id: couponId,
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
    setCouponId(id);
  };
  // getting single coupon
  const { isLoading: singleCouponLoading } = useQuery(
    [`/api/Coupon/Get?CouponId=${couponId}`, couponId],

    {
      enabled: !!couponId,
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

  const time = (e) => {
    console.log(e);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Coupon" motherMenu="Coupon" pageContent="Coupon" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {couponId ? "Update" : "Add"} Coupon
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
                          htmlFor="val-paymentMethodType"
                        >
                          Payment Method Type
                        </label>
                        <div className="col-lg-6">
                          <Select
                            isMulti
                            name="colors"
                            options={options}
                            classNamePrefix="select"
                            placeholder="Select Payment Method Type"
                          />
                          {/* <select
                            className="form-select"
                            id="val-paymentMethodType"
                            name="val-paymentMethodType"
                            defaultValue={singleCoupon.roleId}
                          >
                            <option value={""}>
                              Please Select Payment Method Type
                            </option>
                            {paymentMethodType?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                              >
                                {name}
                              </option>
                            ))}
                          </select> */}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-paymentMethodId"
                        >
                          Payment Method
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-paymentMethodId"
                            name="val-paymentMethodId"
                            defaultValue={singleCoupon.paymentMethodId}
                            {...register("paymentMethodId")}
                          >
                            <option value={""}>
                              Please Select Payment Method
                            </option>
                            {paymentMethodType?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentMethodId?.message}
                            </p>
                          )}
                        </div>
                      </div>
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
                    <div className="col-xl-6">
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
                          htmlFor="isActive"
                        >
                          Is Active
                        </label>
                        <div className="col-lg-6">
                          <div class="form-check form-switch">
                            <input
                              class="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                            />
                            <label class="form-check-label" for="isActive">
                              Is Active
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isApplyWithSpecialCoupon"
                        >
                          Is Apply With Special Coupon
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isApplyWithSpecialCoupon"
                              className="form-check-input"
                              type="checkbox"
                            />
                            <label
                              htmlFor="isApplyWithSpecialCoupon"
                              className="form-check-label"
                            >
                              Is Apply With Special Coupon
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isSuperadmin?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!couponId ? (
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
                              setCouponId("");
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
              <h4 className="card-title">Coupons List</h4>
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
              <CouponTable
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

export default Coupon;
