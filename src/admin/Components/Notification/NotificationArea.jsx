import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import NotificationAreaTable from "./NotificationAreaTable";
import PageTitle from "../SharedLayouts/PageTitle";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";

//Notification create schema
const notification_schema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required("Notification Area Name is required")
      .max(200, "Notification Area Name should be less than 200 characters"),
    isActive: yup.string().required("Notification Area status is required"),
  })
  .required();

const NotificationArea = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);
  const [notificationId, setNotificationId] = useState("");
  const [singleNotification, setSingleNotification] = useState({});
  const [notifcationAreaName, setNotificationAreaName] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  // Airline submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(notification_schema),
  });

  // Airline List Query
  const {
    data: { data: allNotificationAreas = [] } = {},
    isLoading: allNotificationsLoading,
    refetch,
  } = useQuery(
    [
      `/api/NotificationArea/GetAll?NotificationAreaName=${notifcationAreaName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );
  // Post Mutation
  const {
    mutate: notificationPostMutation,
    isLoading: notificationPostLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.post("/api/NotificationArea/Add", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );

  // Update Mutation
  const {
    mutate: notificationUpdateMutation,
    isLoading: notificationUpdateLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.put("/api/NotificationArea/Update", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        setSingleNotification({});
        refetch();
        reset();
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!notificationId) {
      notificationPostMutation(data);
    } else {
      data["id"] = notificationId;
      notificationUpdateMutation(data);
    }
  };

  //search handler
  const searchHandler = () => {
    setNotificationAreaName(searchRef.current.value);
  };

  const setFormValue = (data) => {
    setValue("name", data?.name);
    setValue("isActive", data?.isActive);
    setFocus("name");
  };

  // notification update handler
  const airlineUpdateHandler = (data) => {
    setSingleNotification(data);
    setFormValue(data);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Notification Area"
        motherMenu="General"
        pageContent="Notification Area"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {notificationId ? "Update" : "Create"} Notification Area
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(handleFormSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Notification Area Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter Notification Area Name"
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
                          htmlFor="isActive"
                        >
                          Status
                          <span className="text-danger">&nbsp;*</span>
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
                              Is Active
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!notificationId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={notificationPostLoading}
                            >
                              {notificationPostLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={notificationUpdateLoading}
                            >
                              {notificationUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {notificationId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValue(singleNotification);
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
                              setSingleNotification({});
                            }}
                            className="btn btn-danger"
                          >
                            {notificationId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Notification Area List</h4>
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
              <NotificationAreaTable
                data={allNotificationAreas}
                dataLoading={allNotificationsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={airlineUpdateHandler}
                refetch={refetch}
                reset={reset}
                setNotificationId={setNotificationId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default NotificationArea;
