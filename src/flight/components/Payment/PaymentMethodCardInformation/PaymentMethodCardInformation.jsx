import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import PaymentMethodCardInformationTable from "./PaymentMethodCardInformationTable";
import useFlightUpdate from "../../../hooks/useFlightUpdate";
import useFlightCreate from "../../../hooks/useFlightCreate";

const PaymentMethodCardInformation = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [paymentMethodCardInfoUpdate, setPaymentMethodCardInfoUpdate] =
    useState("");

  const [paymentSingleBankInfo, setPaymentSingleBankInfo] = useState(null);

  //getting currency data
  const {
    refetch,
    isLoading: paymentMethodCardInfoAllLoading,
    data: { data: paymentMethodCardInfoAll = {} } = {},
  } = useQuery(
    [
      `/api/PaymentMethodCardInformation/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting payment Method bank info data
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    "/api/PaymentMethodBankInformation/DropdownForPaymentMethodBankInformation",
  ]);

  // Add Mutation
  const {
    mutate: paymentMethodCardInfoMutate,
    isLoading: paymentMethodCardInfoCreateLoading,
  } = useFlightCreate({
    endpoint: "/api/PaymentMethodCardInformation/Add",
    onSuccess: () => {
      refetch();
      reset();
    },
  });

  // Update Mutation
  const {
    mutate: updatePaymentMethodCardInfoMutation,
    isLoading: updatePaymentMethodCardInfoLoading,
  } = useFlightUpdate({
    endpoint: "/api/PaymentMethodCardInformation/Update",
    onSuccess: () => {
      setPaymentMethodCardInfoUpdate(null);
      refetch();
      reset();
    },
  });

  // payment method card info validation schema
  //paymentMethodType
  let paymentMethodBank = paymentSingleBankInfo?.map(
    (item = {}) => `${item?.id}`,
  );
  const paymentMethodCardInfoSchema = yup
    .object()
    .shape({
      name: yup.string().trim().required("Name is required"),
      paymentMethodId: yup
        .mixed()
        .oneOf(paymentMethodBank ?? [], "Choose a payment method")
        .required(),
      channel: yup
        .string()
        .test("channel", "Channel number must be greater then 0 ", (value) => {
          return parseInt(value) > 0;
        })
        .matches(
          /^(?!0\d)\d{1,3}$/,
          "Maximum number limit 3 digit and no decimal number",
        )
        .required("Channel number required"),
    })
    .required();

  // payment method card info submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(paymentMethodCardInfoSchema),
  });

  const paymentMethodBankInfoId = watch("paymentMethodBankInfo");
  //getting payment Method bank info data
  const { data } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentCardInfo/${paymentMethodBankInfoId}`,
    ],

    {
      enabled: !!paymentMethodBankInfoId,
      onSuccess: () => {
        setPaymentSingleBankInfo(data);
      },
    },
  );

  const formSubmitHandler = (data) => {
    if (!paymentMethodCardInfoUpdate?.id) {
      paymentMethodCardInfoMutate({ ...data });
    } else {
      updatePaymentMethodCardInfoMutation({
        ...paymentMethodCardInfoUpdate,
        ...data,
      });
    }
  };

  const setFormData = (data) => {
    setValue("name", data?.name);
    setValue("paymentMethodId", `${data?.paymentMethodId}`);
    setValue("channel", data?.channel);
    // setValue("isDefault", data?.isDefault);
    setValue("isActive", data?.isActive);
  };

  const selectForUpdateHandler = (data) => {
    setPaymentMethodCardInfoUpdate(data);
    setFormData(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Payment Card information"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {paymentMethodCardInfoUpdate?.id ? "Update" : "Create"} Payment
                Card info
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Payment method input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-payment-method-id"
                        >
                          Payment Method Bank Info
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-payment-method-id"
                            name="val-payment-method-id"
                            {...register("paymentMethodBankInfo")}
                          >
                            <option value={""} hidden>
                              Select one
                            </option>
                            {paymentMethodBankInfo?.map(
                              ({ name = "", id = "" }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              ),
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.paymentMethodBankInfo?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* channel  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-channel"
                        >
                          Channel
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-channel"
                            name="val-channel"
                            placeholder="Enter channel number"
                            {...register("channel")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.channel?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* payment method card default Status  */}
                      {/* <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-default"
                        >
                          Default
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="default"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register("isDefault")}
                            />
                            <label
                              htmlFor="default"
                              className="form-check-label"
                            >
                              Is Default
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isDefault?.message}
                            </p>
                          )}
                        </div>
                      </div> */}
                      {/* payment method card Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isActive"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register("isActive")}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label"
                            >
                              Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!paymentMethodCardInfoUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodCardInfoCreateLoading}
                            >
                              {paymentMethodCardInfoCreateLoading
                                ? `Saving...`
                                : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updatePaymentMethodCardInfoLoading}
                            >
                              {updatePaymentMethodCardInfoLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {paymentMethodCardInfoUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormData(paymentMethodCardInfoUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setPaymentMethodCardInfoUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {paymentMethodCardInfoUpdate?.id
                              ? "Cancel"
                              : "Reset"}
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
              <h4 className="card-title col-lg-8">
                Payment Card Information list
              </h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <PaymentMethodCardInformationTable
                data={paymentMethodCardInfoAll}
                dataLoading={paymentMethodCardInfoAllLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={selectForUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethodCardInformation;
