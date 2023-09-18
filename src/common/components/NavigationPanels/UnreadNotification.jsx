import { useMutation } from "@tanstack/react-query";
import moment from "moment";
import React, { useState } from "react";
import { Dropdown } from "react-bootstrap";
import { HiOutlineTicket } from "react-icons/hi";
import { LuFileWarning } from "react-icons/lu";
import { TbBrandBooking, TbTicketOff } from "react-icons/tb";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Link } from "react-router-dom";
import Loader from "../../../flight/components/SharedLayouts/Loader";
import flightAPI from "../../../flight/helpers/flightAPI";
import mutationToaster from "../../../flight/helpers/mutationToaster";

const statusIcons = {
  1: <TbBrandBooking className="bg-white fs-1 rounded-circle p-1" />,
  2: <LuFileWarning className="bg-white fs-1 rounded-circle p-1" />,
  3: <HiOutlineTicket className="bg-white fs-1 rounded-circle p-1" />,
  4: <TbTicketOff className="bg-white fs-1 rounded-circle p-1" />,
};

const statusColors = {
  1: "success",
  2: "danger",
  3: "success",
  4: "danger",
};

const formatTime = (dateTime) =>
  moment(dateTime).format("DD MMMM YYYY - hh:mm A");

const UnreadNotification = ({
  notifications = [],
  refetchNotification = false,
}) => {
  const [updateId, setUpdateId] = useState(null);

  const { mutate: readNotificationMutation, isLoading: readLoading } =
    useMutation(
      () =>
        mutationToaster(
          flightAPI.put("/api/PushNotification/Update", {
            id: updateId,
          }),
        ),
      {
        onSuccess: () => {
          setUpdateId(null);
          refetchNotification();
        },
      },
    );

  const handleNotificationClick = (id) => {
    if (id) {
      setUpdateId(id);
      readNotificationMutation();
    }
  };

  return (
    <div className="notification_container">
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end"
      >
        <PerfectScrollbar className="widget-media dz-scroll p-3 unread-notif-panel">
          {notifications?.length ? (
            <ul className="timeline">
              {notifications?.map((notification, index) => (
                <li
                  key={index}
                  className="notification-item"
                  onClick={() => handleNotificationClick(notification?.id)}
                >
                  <div className="timeline-panel">
                    <div
                      className={`media me-2 text-${
                        statusColors[notification?.status]
                      }`}
                    >
                      {readLoading && updateId === notification?.id ? (
                        <Loader />
                      ) : (
                        statusIcons[notification?.status]
                      )}
                    </div>
                    <div className="media-body">
                      <p className="mb-1 notification_message">
                        {notification?.message}
                      </p>
                      <small className="d-block">
                        {formatTime(notification?.sendAt)}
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

        <Dropdown.Item className="see-all-link">
          <Link to="/push-notification">
            See all notifications <i className="ti-arrow-right" />
          </Link>
        </Dropdown.Item>
      </Dropdown.Menu>
    </div>
  );
};

export default UnreadNotification;
