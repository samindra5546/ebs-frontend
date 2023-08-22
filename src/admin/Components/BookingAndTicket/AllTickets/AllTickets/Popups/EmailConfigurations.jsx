import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import Select from "react-select";
import * as yup from "yup";
import AppMarkDownEditor from "../../../../Common/FormComponents/AppMarkDownEditor";

const EmailConfigurations = () => {
  //getting notification option data
  const { data: { data: notificationOptionData = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForNotificationData",
  ]);

  const emails = [
    "test@sdaav.vsd",
    "test@sdsv.vsd",
    "test@sdav.vsd",
    "test@sadv.vsd",
    "test@sdva.vsd",
    "test@sdv.vsda",
  ];

  // validation schema
  const validationSchema = yup
    .object({
      to: yup.mixed().oneOf(emails ?? [], "Emails as to is required"),
      cc: yup.mixed().oneOf(emails ?? [], "Emails as cc is required"),
      subject: yup.string().trim().required("Subject is required"),
      body: yup.string().trim().required("Message is required"),
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(validationSchema),
  });

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Email Template</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            {/* input form section */}
            <form className="form-valide" onSubmit={handleSubmit(console.log)}>
              <div className="row">
                <div className="col-xl-12">
                  {/* To  input */}
                  <Controller
                    control={control}
                    name="to"
                    defaultValue={[]}
                    render={({
                      field: { value, onChange },
                      fieldState: { error },
                    }) => {
                      return (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-3 col-form-label"
                            htmlFor="val-receiverId"
                          >
                            To
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-6">
                            <Select
                              isMulti
                              inputId="val-countryId"
                              classNamePrefix="select"
                              placeholder="Select emails to send mail"
                              options={emails.map((email) => ({
                                value: email,
                                label: email,
                              }))}
                              value={value.map((email) => ({
                                value: email,
                                label: email,
                              }))}
                              onChange={(e) => onChange(e.map((e) => e.value))}
                            />

                            {!!error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* CC  input */}
                  <Controller
                    control={control}
                    name="cc"
                    defaultValue={[]}
                    render={({
                      field: { value, onChange },
                      fieldState: { error },
                    }) => {
                      return (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-3 col-form-label"
                            htmlFor="val-receiverId"
                          >
                            CC
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-6">
                            <Select
                              isMulti
                              inputId="val-countryId"
                              classNamePrefix="select"
                              placeholder="Select emails to send mail"
                              options={emails.map((email) => ({
                                value: email,
                                label: email,
                              }))}
                              value={value.map((email) => ({
                                value: email,
                                label: email,
                              }))}
                              onChange={(e) => onChange(e.map((e) => e.value))}
                            />

                            {!!error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* email subject input */}
                  <Controller
                    control={control}
                    name="subject"
                    render={({ field, fieldState: { error } }) => {
                      return (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-3 col-form-label"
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
                              name="subject"
                              placeholder="Enter email subject"
                              maxLength={200}
                              {...field}
                            />

                            {!!error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* Body input */}
                  <Controller
                    control={control}
                    name="body"
                    defaultValue="<p></p>"
                    render={({
                      field: { value, onChange },
                      fieldState: { error },
                    }) => {
                      return (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-3 col-form-label"
                            htmlFor="val-body"
                          >
                            Body
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-8">
                            <div className="mb-3">
                              Format:
                              {notificationOptionData?.map(
                                ({ name = "", id = "" }) => (
                                  <span
                                    key={id}
                                    className="text-primary m-1 inline-block"
                                    role="button"
                                    onClick={() => console.log(name)}
                                  >
                                    {name},
                                  </span>
                                )
                              )}
                            </div>

                            <AppMarkDownEditor
                              value={value}
                              onChange={onChange}
                            />

                            {!!error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }}
                  />

                  {/* action buttons */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-9 ms-auto d-flex gap-1">
                      <button className="btn btn-primary" type="submit">
                        Send E-mail
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          reset();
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
  );
};

export default EmailConfigurations;
