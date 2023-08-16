import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import SMSTemplateTable from "./SMSTemplateTable";

const SMSTemplate = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [editorData, setEditorData] = useState("");
  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");
  const [smsTemplateUpdate, setSMSTemplateUpdate] = useState("");
  const [smsFormatVal, setSMSFormatVal] = useState("");

  //getting sms template data
  const {
    refetch,
    isLoading: smsTemplateDataLoading,
    data: { data: smsTemplateData = {} } = {},
  } = useQuery(
    [
      `/api/SMSTemplate/GetAll?Message=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  //getting notification Area data
  const { data: { data: notificationAreaData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationArea",
  ]);
  //getting notification receiver data
  const { data: { data: notificationReceiverAreaData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationReceiver",
  ]);
  //getting notification option data
  const { data: { data: notificationOptionData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationData",
  ]);

  const notificationAreaIds = notificationAreaData.map((item) => `${item.id}`);
  const notificationOptionIds = notificationOptionData.map(
    (item) => `${item.id}`
  );
  // validation schema
  const validationSchema = yup
    .object({
      notificationAreaId: yup
        .mixed()
        .required("Notification area is required")
        .oneOf(notificationAreaIds ?? [], "Notification area is required"),
      notificationReceiverId: yup
        .mixed()
        .required("Select one receiver type")
        .oneOf(notificationOptionIds ?? [], "Notification area is required"),
      message: yup
        .string()
        .trim()
        .required("Messge is required")
        .max(500, "Message should be less than 500 characters"),
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
  });

  // Add Mutation
  const { mutate: addSMSTemplateMutation, isLoading: addSMSTemplateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/SMSTemplate/Add", payload),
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
  const {
    mutate: updateSMSlTemplateMutation,
    isLoading: updateSMSlTemplateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/SMSTemplate/Update", payload),
    {
      onSuccess: ({ data }) => {
        notifySuccess(data.message);
        setSMSTemplateUpdate(null);
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const formSubmitHandler = (data) => {
    if (!smsTemplateUpdate?.id) {
      addSMSTemplateMutation(data);
    } else {
      updateSMSlTemplateMutation({
        ...smsTemplateUpdate,
        ...data,
      });
    }
  };

  const setFormData = (data) => {
    setValue("notificationAreaId", `${data?.notificationAreaId}`);
    setValue("notificationReceiverId", `${data?.notificationReceiverId}`);
    setValue("message", data?.message);
    setFocus("notificationAreaId");
  };

  const selectForUpdateHandler = (data) => {
    clearErrors();
    setSMSTemplateUpdate(data);
    setFormData(data);
    setFocus("notificationAreaId");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  const handleCopy = async (text) => {
    try {
      const textToCopy = text;
      await navigator.clipboard.writeText(textToCopy);
      setSMSFormatVal(textToCopy);
      let messageVal = getValues("message");
      let modiString = messageVal + textToCopy;
      setValue("message", modiString);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };

  return (
    <Fragment>
      <PageTitle activeMenu="SMS Template" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!smsTemplateUpdate?.id ? "Update" : "Create"} SMS Template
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
                            {notificationAreaData?.map(
                              ({ name = "", id = "" }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationAreaId?.message}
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
                            name="notificationReceiverId"
                            {...register("notificationReceiverId")}
                          >
                            <option value={""} hidden>
                              Please select one
                            </option>
                            {notificationReceiverAreaData?.map(
                              ({ name = "", id = "" }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationReceiverId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* message input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-message"
                        >
                          Message
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <div className="pb-3">
                            {" "}
                            Format:
                            {notificationOptionData?.map(
                              ({ name = "", id = "" }) => (
                                <span
                                  key={id}
                                  className="text-primary m-1 inline-block"
                                  role="button"
                                  onClick={() => handleCopy(name)}
                                >
                                  {name},
                                </span>
                              )
                            )}
                          </div>
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-message"
                            name="message"
                            rows="5"
                            placeholder="Write your message here..."
                            {...register("message")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.message?.message}
                            </p>
                          )}
                        </div>
                        {/* <div className="col-lg-2">
                          <select
                            className="form-select"
                            id="val-receiverId"
                            name="receiverId"
                            onChange={(e) => handleCopy(e.target.value)}
                          >
                            <option value={""} hidden>
                              Select to insert
                            </option>
                            {notificationOptionData?.map(
                              ({ name = "", id = "" }) => (
                                <option value={name} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                        </div> */}
                      </div>

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!smsTemplateUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addSMSTemplateLoading}
                            >
                              {addSMSTemplateLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateSMSlTemplateLoading}
                            >
                              {updateSMSlTemplateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {smsTemplateUpdate?.id && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                setFormData(smsTemplateUpdate);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSMSTemplateUpdate({});
                              setEditorData("");
                            }}
                            className="btn btn-danger"
                          >
                            {smsTemplateUpdate?.id ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">SMS Template List</h4>
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
            </div>
            <div className="card-body">
              <SMSTemplateTable
                data={smsTemplateData}
                dataLoading={smsTemplateDataLoading}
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

export default SMSTemplate;
