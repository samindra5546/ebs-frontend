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

  const { isLoading: allCompaniesLoading, refetch } = useQuery(
    [
      `/api/PaymentMethod/GetAll?PaymentMethodName=${paymentMethodName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllPaymentMethods(res);
        } else {
          setPaymentMethodName("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      },
    }
  );

  //getting payment method types
  const {
    isLoading: allPaymentMethodTypesLoading,
    data: { data: paymentMethodTypes = [] } = {},
  } = useQuery(
    [`/api/PaymentMethodTypes/DropdownForOrganization`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        if (res.isSuccess) {
          setAllPaymentMethodTypes(res);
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

  //payment method create schema
  let paymentMethodTypeData = paymentMethodTypes?.map(
    (item = {}) => `${item?.id}`
  );
  const paymentMethodSchema = yup
    .object({
      paymentMethodName: yup
        .string()
        .required("Payment method name is required"),
      paymentMethodTypeId: yup
        .mixed()
        .oneOf(paymentMethodTypeData ?? [], "Choose a payment method type")
        .required(),
    })
    .required();

  // payment method  create mutation
  const { mutate: paymentMethodAddMutate, isLoading: paymentMethodLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/PaymentMethod/Add", payload),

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

  // payment method update mutation
  const {
    mutate: paymentMethodUpdateMutate,
    isLoading: paymentMethodUpdateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/PaymentMethod/Update", payload),

    {
      onSuccess: (response) => {
        if (response.data.isSuccess) {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setPaymentMethodId("");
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

  // payment method submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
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
  const paymentMethodUpdateHandler = (id) => {
    reset();
    setPaymentMethodId(id);
  };

  // getting single payment method
  const { isLoading: singlePaymentMethodLoading } = useQuery(
    [
      `/api/PaymentMethod/Get?PaymentMethodId=${paymentMethodId}`,
      paymentMethodId,
    ],

    {
      enabled: !!paymentMethodId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("paymentMethodName", res.data.paymentMethodName);
          setValue("paymentMethodTypeId", `${res.data.paymentMethodTypeId}`);
          setValue("logo", `${res.data.logo}`);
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
    setPaymentMethodName(searchRef.current.value);
  };

  return (
    <Fragment>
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
                          htmlFor="val-payment-method-type"
                        >
                          Payment Method Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-payment-method-type"
                            name="val-payment-method-type"
                            defaultValue={""}
                            {...register("paymentMethodTypeId")}
                          >
                            <option value={""}>
                              Please select payment method type
                            </option>
                            {paymentMethodTypes?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={
                                  singlePaymentMethod.paymentMethodId === id
                                }
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentMethodTypeId?.message}
                            </p>
                          )}
                        </div>
                      </div>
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
                            {...register("paymentMethodName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentMethodName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Campaign Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone control={control} />
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!paymentMethodId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodLoading}
                            >
                              {paymentMethodLoading ? `Saving...` : "Save"}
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
                allCompaniesLoading={allCompaniesLoading}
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
