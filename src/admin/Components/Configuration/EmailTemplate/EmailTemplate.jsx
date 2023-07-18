import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TableSearchBar from "../../Common/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import EmailTemplateTable from "./EmailTemplateTable";
import CEditor from "../../Common/CEditor";

const EmailTemplate = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const mailOption = [
    { id: 1, name: "[Name]" },
    { id: 2, name: "[FullName]" },
    { id: 3, name: "[ContactNumber]" },
  ];

  const [mailFormatVal, setMailFormatVal] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [searchParam, setSearchParam] = useState("");
  const [currencyUpdate, setCurrencyUpdate] = useState("");
  console.log(mailFormatVal);

  //getting currency data
  const {
    refetch,
    isLoading: currencyDataLoading,
    data: { data: currencyData = {} } = {},
  } = useQuery(
    [
      `/api/Currency/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );

  //getting currency data
  const { data: { data: countryData = [] } = {} } = useQuery(
    ["/api/Country/DropdownForCountries"],
    {
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    }
  );

  // Add Mutation
  const { mutate: addCurrencyMutation, isLoading: addCurrencyLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Currency/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Update Mutation
  const { mutate: updateCurrencyMutation, isLoading: updateCurrencyLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Currency/Update", payload),
      {
        onSuccess: ({ data }) => {
          notifySuccess(data.message);
          setCurrencyUpdate(null);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Currency validation schema
  const currencySchema = yup
    .object({
      name: yup
        .string()
        .required("Name is required")
        .max(200, "Name should not be more than 200 characters"),
      countryId: yup.string().required("Country is required"),
      code: yup
        .string()
        .required("Code is required")
        .max(50, "Code should not be more than 50 characters"),
      symbol: yup
        .string()
        .required("Symbol is required")
        .max(20, "Symbol should not be more than 20 characters"),
      isActive: yup.boolean().required("Status is required"),
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(currencySchema),
  });

  const formSubmitHandler = (data) => {
    if (!currencyUpdate?.id) {
      addCurrencyMutation({ ...data });
    } else {
      updateCurrencyMutation({
        ...currencyUpdate,
        ...data,
      });
    }
  };

  const setFormData = (data) => {
    setValue("name", data?.name);
    setValue("countryId", data?.countryId);
    setValue("code", data?.code);
    setValue("symbol", data?.symbol);
    setValue("isActive", data?.isActive);
    setFocus("name");
  };

  const selectForUpdateHandler = (data) => {
    setCurrencyUpdate(data);
    setFormData(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Email Template" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!currencyUpdate?.id ? "Update" : "Create"} Email Template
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
                    <div className="col-xl-12">
                      {/* notification area input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-notificationAreaId"
                        >
                          Notification Area
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-notificationAreaId"
                            name="notificationAreaId"
                            {...register("notificationAreaId")}
                          >
                            <option value={""} hidden>
                              Please select one
                            </option>
                            {countryData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationAreaId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* email subject input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Subject
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-subject"
                            name="val-subject"
                            placeholder="Enter email subject"
                            maxLength={200}
                            {...register("subject")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.subject?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Body input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-body"
                        >
                          Body
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          {/* <textarea
                            className="form-txtarea form-control"
                            id="val-body"
                            name="val-body"
                            rows="5"
                            placeholder="Write message...."
                            {...register("body")}
                          ></textarea>

                          {errors && (
                            <p className="text-danger m-0">
                              {errors.body?.message}
                            </p>
                          )} */}
                          <CEditor
                            mailFormatVal={mailFormatVal}
                            setMailFormatVal={setMailFormatVal}
                          />
                        </div>
                        <div className="col-lg-2">
                          <select
                            className="form-select"
                            id="val-receiverId"
                            name="receiverId"
                            // {...register("receiverId")}
                            onChange={(e) => setMailFormatVal(e.target.value)}
                          >
                            <option value={""} hidden>
                              Please select one
                            </option>
                            {mailOption?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.receiverId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Receiver  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-receiverId"
                        >
                          Receiver
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-receiverId"
                            name="receiverId"
                            {...register("receiverId")}
                          >
                            <option value={""} hidden>
                              Please select one
                            </option>
                            {countryData?.map(({ name = "", id = "" }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.receiverId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!currencyUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addCurrencyLoading}
                            >
                              {addCurrencyLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCurrencyLoading}
                            >
                              {updateCurrencyLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {currencyUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormData(currencyUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCurrencyUpdate({});
                            }}
                            className="btn btn-danger"
                          >
                            {currencyUpdate?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">Email Template List</h4>
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
            </div>
            <div className="card-body">
              <EmailTemplateTable
                data={currencyData}
                dataLoading={currencyDataLoading}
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

export default EmailTemplate;
