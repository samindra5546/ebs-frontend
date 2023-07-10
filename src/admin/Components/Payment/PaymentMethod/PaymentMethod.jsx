import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import PaymentMethodTable from "./PaymentMethodTable";
import ImageDropzone from "../../Common/ImageDropzone";

const PaymentMethod = () => {
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [paymentMethodName, setPaymentMethodName] = useState("");
  const [allPaymentMethods, setAllPaymentMethods] = useState([]);
  const [singlePaymentMethod, setSinglePaymentMethod] = useState({});
  const [allPaymentMethodTypes, setAllPaymentMethodTypes] = useState([]);
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const { isLoading: allPaymentMethodLoading, refetch } = useQuery(
    [
      `/api/PaymentMethod/GetAll?PaymentMethodName=${paymentMethodName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllPaymentMethods(res);
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      },
    }
  );

  //payment method create schema

  const paymentMethodSchema = yup
    .object({
      name: yup.string().trim().required("Payment method name is required"),
      logo: yup.string().trim().required("Payment method logo is required"),
      channel: yup.string().trim().required("Channel is required"),
      isCard: yup.string().trim().required("Is Card is required"),
      status: yup.string().trim().required("Status is required"),
    })
    .required();

  // payment method  create mutation
  const {
    mutate: paymentMethodAddMutate,
    isLoading: paymentMethodCreationLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.post("/api/PaymentMethod/Add", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        reset();
        refetch();
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );

  // payment method update mutation
  const {
    mutate: paymentMethodUpdateMutate,
    isLoading: paymentMethodUpdateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/PaymentMethod/Update", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
        setPaymentMethodId("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );

  // payment method submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    setFocus,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(paymentMethodSchema),
  });

  const onSubmit = (data) => {
    if (paymentMethodId) {
      paymentMethodUpdateMutate({
        id: paymentMethodId,
        paymentMethodName: data.paymentMethodName,
        paymentMethodTypeId: parseInt(data.paymentMethodTypeId),
      });
    } else {
      paymentMethodAddMutate(data);
    }
  };
  // payment method update handler
  const paymentMethodUpdateHandler = (data) => {
    reset();
    setPaymentMethodId(data);
    setFormValues(data);
    setSinglePaymentMethod(data);
  };

  const setFormValues = (data) => {
    setValue("paymentMethodName", data.paymentMethodName);
    setValue("paymentMethodTypeId", `${data.paymentMethodTypeId}`);
    setValue("logo", `${data.logo}`);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setPaymentMethodName(searchRef.current.value);
  };

  const clearSearch = () => {
    searchRef.current.value = "";
    setPaymentMethodName("");
    setPage(1);
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Payment Method"
        motherMenu="Common"
        pageContent="Payment Method"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {paymentMethodId ? "Update" : "Add"} Payment Method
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
                          htmlFor="val-payment-method"
                        >
                          Payment Method Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-payment-method"
                            name="val-payment-method"
                            placeholder="Enter payment method name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-channel"
                        >
                          Channel
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-channel"
                            name="val-channel"
                            placeholder="Enter channel"
                            {...register("channel")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.channel?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isCard"
                        >
                          Is Card
                        </label>
                        <div className="col-lg-6">
                          <div class="form-check form-switch">
                            <input
                              class="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isCard"
                            />
                            <label class="form-check-label" for="isCard">
                              Is Card
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isActive"
                        >
                          Status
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
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 240px X Height: 88px)"}
                            aspectRatioInfo={"350/150"}
                            // widthInfo={"350px"}
                            registerName={"image"}
                          />
                          {singlePaymentMethod?.data?.imageUrl && (
                            <a
                              href={singlePaymentMethod?.data?.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!paymentMethodId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodCreationLoading}
                            >
                              {paymentMethodCreationLoading
                                ? `Saving...`
                                : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setPaymentMethodId("");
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
              <h4 className="card-title">Payment Method List</h4>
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
              <PaymentMethodTable
                allPaymentMethods={allPaymentMethods}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                paymentMethodUpdateHandler={paymentMethodUpdateHandler}
                allCompaniesLoading={allPaymentMethodLoading}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethod;
