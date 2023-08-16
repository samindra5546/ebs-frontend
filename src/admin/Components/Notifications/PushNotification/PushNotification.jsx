import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import NotificationsTable from "./PushNotificationTable";

const Notifications = () => {
  const searchRef = useRef(null);

  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");

  const [pushNotificationType, setPushNotificationType] = useState(1);
  const [PushNotificationStatusTypes, setPushNotificationStatusTypes] =
    useState("");

  const {
    isLoading: allPushNotificationsLoading,
    data: allPushNotifications,
    refetch,
  } = useQuery(
    [
      `/api/PushNotification/GetAll?PushNotificationType=${pushNotificationType}&Status=${PushNotificationStatusTypes}&BooklingId=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  // push notifications update mutation
  const { mutate: pushNotificationUpdateMutate } = useMutation(
    (payload) =>
      globalAxiosInstance.put("/api/PushNotification/Update", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const pushNotificationUpdateHandler = (id) => {
    pushNotificationUpdateMutate({
      id: id,
    });
  };

  const onSubmit = (data) => {
    setPushNotificationStatusTypes(data?.status);
    setPushNotificationType(data?.type);
    setPage(1);
  };

  // submit form
  const { register, handleSubmit, reset } = useForm();

  return (
    <Fragment>
      <PageTitle
        activeMenu="Push Notification"
        motherMenu="Notification"
        pageContent="Notification"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* <div className="card-header">
              <h4 className="card-title"></h4>
            </div> */}
            <div className="card-body">
              <div className="basic-form">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="form-group mb-3 col-md-2">
                      <label>Notification Type</label>
                      <select
                        defaultValue={"option"}
                        id="inputState"
                        className="form-select"
                        {...register("type")}
                      >
                        <option value={1}>All</option>
                        <option value={2}>Read</option>
                        <option value={3}>Unread</option>
                      </select>
                    </div>
                    <div className="form-group mb-3 col-md-2">
                      <label>Category</label>
                      <select
                        defaultValue={"option"}
                        id="inputState"
                        className="form-select"
                        {...register("status")}
                      >
                        <option value={""}>All</option>
                        <option value={1}>Booking Confirmed</option>
                        <option value={2}>Booking Failed</option>
                        <option value={3}>Ticket Confirmed</option>
                        <option value={4}>Ticket Failed</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Search
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Push Notifications List</h4>
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
            </div>
            <div className="card-body">
              <NotificationsTable
                allPushNotifications={allPushNotifications}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                pushNotificationUpdateHandler={pushNotificationUpdateHandler}
                allPushNotificationsLoading={allPushNotificationsLoading}
                refetch={refetch}
                reset={reset}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Notifications;
