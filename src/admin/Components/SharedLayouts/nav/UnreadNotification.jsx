import { useMutation } from "@tanstack/react-query";
import moment from "moment";
import React, { useState } from "react";
import { Dropdown } from "react-bootstrap";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Link } from "react-router-dom";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import Loader from "../Loader";

const UnreadNotification = ({
  notifications = [],
  refetchNotification = false,
}) => {
  const [updateId, setUpdateId] = useState(null);

  const { mutate: readNotificationMutation, isLoading: readLoading } =
    useMutation(
      () =>
        globalAxiosInstance.put("/api/PushNotification/Update", {
          id: updateId,
        }),
      {
        onSuccess: () => {
          setUpdateId(null);
          refetchNotification();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  const handleNotificationClick = (id) => {
    setUpdateId(id);
    readNotificationMutation();
  };

  return (
    <div className="notification_container">
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end"
      >
        <PerfectScrollbar className="widget-media dz-scroll p-3 unread-notif-panel">
          {!!notifications?.length ? (
            <ul className="timeline">
              {notifications?.map((notification, index) => (
                <li
                  key={index}
                  className="notification-item"
                  onClick={() => handleNotificationClick(notification?.id)}
                >
                  <div className="timeline-panel">
                    <div className={`media me-2 `}>
                      {Boolean(readLoading && updateId === notification?.id) ? (
                        <Loader />
                      ) : (
                        <i className="fa fa-home" />
                      )}
                    </div>
                    <div className="media-body">
                      <p className="mb-1 notification_message">
                        {notification?.message}
                      </p>
                      <small className="d-block">
                        {moment(notification?.sendTime).format(
                          "DD MMMM YYYY - hh:mm A"
                        )}
                      </small>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-primary fs-5 text-center mt-2">
              No unread notifications
            </div>
          )}
        </PerfectScrollbar>

        <div className="text-center mt-1">
          <Link to="#">
            See all notifications <i className="ti-arrow-right" />
          </Link>
        </div>
      </Dropdown.Menu>
    </div>
  );
};

export default UnreadNotification;
