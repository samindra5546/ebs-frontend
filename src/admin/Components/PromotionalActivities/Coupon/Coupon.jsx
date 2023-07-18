import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { Table } from "react-bootstrap";
import { useFieldArray, useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import TableSearchBar from "../../Common/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import CouponTable from "./CouponTable";
import PaymentTable from "./PaymentTable";

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState("");
  const [couponLoading, setCouponLoading] = useState("");

  //   coupon code for search
  const [searchParam, setSearchParam] = useState("");
  const searchRef = useRef(null);

  // page and size for pagination
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {},
  } = useQuery([
    `/api/Coupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`,
  ]);

  //getting single coupon data
  const {
    refetch: singleCouponRefetch,
    isLoading: singleCouponLoading,
    data: { data: singleCouponData = {} } = {},
  } = useQuery([`/api/Coupon/Get/${couponId}`, couponId], {
    enabled: !!couponId,
    onSuccess: (data) => {
      console.log(data);
      setFocus("code");
      setValue("code", data.data.code);
      setValue("discountType", `${data.data.discountType}`);
      setValue("discountValue", parseInt(data.data.discountValue));
      setValue("isActive", data.data.isActive);
      setValue("isApplyWithSpecialCoupon", data.data.isApplyWithSpecialCoupon);
      setValue("validFrom", data.data.validFrom);
      setValue("validTo", data.data.validTo);
      setValue("validTo", data.data.validTo);
      setValue("description", data.data.description);
      setValue("couponPaymentMethods", data.data.couponPaymentMethods);
      setTimeout(() => {
        setValue("couponPaymentMethods", data.data.couponPaymentMethods);
      }, 3000);
    },
  });

  //.........getting discount Type data.........//
  const { data: { data: discountTypeData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  //discountType
  let discountType = discountTypeData?.map((item = {}) => `${item?.id}`);

  //coupon create validation schema
  const couponCreateSchema = yup.object({
    code: yup.string().required("Code is required"),
    description: yup.string().required("Description is required"),
    discountType: yup
      .mixed()
      .oneOf(discountType ?? [], "Choose discount type")
      .required(),
    discountValue: yup.string().required("Discount Amount is required"),
    validFrom: yup.string().required("Valid From is required"),
    validTo: yup.string().required("Valid To is required"),
    couponPaymentMethods: yup.array().of(
      yup.object().shape({
        paymentMethodId: yup.string().required("Payment Method is required"),
        isCardType: yup.string().notRequired(),
        paymentMethodCardInformationId: yup
          .string()
          .when("isCardType", (isCardType, schema) =>
            isCardType[0] === "true"
              ? schema.required("Payment Card is required")
              : schema
          ),
        brandType: yup
          .string()
          .when("isCardType", (isCardType, schema) =>
            isCardType[0] === "true"
              ? schema.required("Brand is required")
              : schema
          ),
        cardType: yup
          .string()
          .when("isCardType", (isCardType, schema) =>
            isCardType[0] === "true"
              ? schema.required("Card Type is required")
              : schema
          ),
      })
    ),
  });

  // coupon submit form
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setFocus,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(couponCreateSchema),
    defaultValues: {
      couponPaymentMethods: [{ paymentMethodId: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "couponPaymentMethods",
  });

  // form submit handler
  const onSubmit = (data) => {
    console.log(data);
    if (!couponId) {
      couponCreateMutate(data);
    } else {
      updateCouponMutation({
        id: couponId,
        ...data,
      });
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Coupon/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
        },
        onError: ({ response }) => {
          if (response.data.data) {
            response?.data?.data?.map((msg) => notifyError(msg));
          } else {
            notifyError(response.data.message);
          }
        },
      }
    );

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Coupon/Update", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data.message);
          setCouponId(null);
          refetch();
          reset();
        },
        onError: ({ response }) => {
          console.log(response.data.data);
          if (response.data.data) {
            response?.data?.data?.map((msg) => notifyError(msg));
          } else {
            notifyError(response?.data?.message ?? "Something went wrong!");
          }
        },
      }
    );

  const couponUpdateHandler = (id) => {
    setCouponId(id);
    setFocus("code");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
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
                {couponId ? "Update" : "Create"} Coupon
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
                            type="text"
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
                      {/* Is Apply With Special Coupon  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isApplyWithSpecialCoupon"
                        >
                          Special Coupon
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isApplyWithSpecialCoupon"
                              className="form-check-input"
                              type="checkbox"
                              {...register("isApplyWithSpecialCoupon")}
                            />
                            <label
                              htmlFor="isApplyWithSpecialCoupon"
                              className="form-check-label"
                            >
                              Yes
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
                      <Table>
                        <thead>
                          <th>Payment method </th>
                          <th>Payment method </th>
                          <th>Brand Type</th>
                          <th>Card Type</th>
                          <th
                            style={{
                              width: "5%",
                            }}
                          >
                            <div>
                              <button
                                type="button"
                                className="btn btn-success"
                                onClick={() => append({})}
                              >
                                + Add
                              </button>
                            </div>
                          </th>
                        </thead>
                        <tbody>
                          {fields?.map((item, index) => {
                            return (
                              <PaymentTable
                                key={index}
                                index={index}
                                control={control}
                                remove={remove}
                                watch={watch}
                                setValue={setValue}
                              />
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                    {/* <div className="row mb-2 justify-content-between g-4">
                      {fields.map((field, index) => (
                        <div className="col-xl-6" key={index}>
                          <CouponPaymentMethod
                            key={field.id}
                            index={index}
                            control={control}
                            remove={remove}
                            watch={watch}
                            setValue={setValue}
                          />
                        </div>
                      ))}
                    </div> */}

                    <div className="col-xl-12">
                      <div className="form-group mb-3  gap-2">
                        <div className="ms-auto d-flex gap-1">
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
                              //   disabled={couponUpdateLoading}
                            >
                              Update
                              {/* {couponUpdateLoading ? "Updating..." : "Update"} */}
                            </button>
                          )}

                          {couponId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleCouponRefetch();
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
                              setCouponId("");
                            }}
                            className="btn btn-danger"
                          >
                            {couponId ? "Cancel" : "Reset"}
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
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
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
