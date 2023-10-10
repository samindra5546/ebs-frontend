import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import RichTextEditor from "../../../admin/Components/Common/RichTextEditor";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const MailSetup = () => {
  const inputFormRef = useRef(null);
  const [mailFormatVal, setMailFormatVal] = useState("");
  const [editorData, setEditorData] = useState("");

  const notificationAreaIds = notificationAreaData.map((item) => `${item.id}`);

  //getting notification option data

  const { data: { data: notificationAreaData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationArea",
  ]);

  const { data: { data: notificationOptionData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationData",
  ]);

  const validationSchema = yup
    .object({
      notificationAreaId: yup
        .mixed()
        .required("event  is required")
        .oneOf(notificationAreaIds ?? [], "Notification area is required"),

      subject: yup.string().trim().required("Subject is required"),
      // body: yup.string().trim().required("Subject is required"),
    })
    .required();

  const {
    mutate: updateEmailTemplateMutation,
    isLoading: updateEmailTemplateLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.put("/api/EmailTemplate/Update", payload),
      ),
    {
      onSuccess: () => {
        setEmailTemplateUpdate(null);
        setEditorData("");
        refetch();
        reset();
      },
    },
  );

  //uncomplete
  const formSubmitHandler = (data) => {
    updateEmailTemplateMutation({
      ...emailTemplateUpdate,
      ...data,
      body: editorData,
    });
  };

  //

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
  });

  return (
    <Fragment>
      <PageTitle activeMenu="Mail Setup" motherMenu="Policy" />

      <div className="py-3">
        <h2>Mail Setup</h2>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Create Email Template</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  //onSubmit={handleSubmit(formSubmitHandler)}
                >
                  <div className="row">
                    <div className="col-xl-12">
                      {/* notification area input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-notificationAreaId"
                        >
                          Mail Event
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-12">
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
                              ),
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationAreaId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-name"
                        >
                          Mail Subject
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-subject"
                            name="subject"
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
                      <div className="form-group mb-3 row">
                        <div className="pt-3">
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
                            ),
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-body"
                        >
                          Mail Body
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                      </div>

                      <div className="form-group mb-3 row">
                        <div className="col-lg-12">
                          <RichTextEditor
                            mailFormatVal={mailFormatVal}
                            setMailFormatVal={setMailFormatVal}
                            editorData={editorData}
                            setEditorData={setEditorData}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-12">
        <div className="text-end mb-3">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={updateEmailTemplateLoading}
          >
            {updateEmailTemplateLoading ? "Updating..." : "Update"}
          </button>
        </div>
      </div>
    </Fragment>
  );
};

export default MailSetup;
