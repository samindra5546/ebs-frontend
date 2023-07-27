import moment from "moment";
import React from "react";
import { Dropdown } from "react-bootstrap";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Link } from "react-router-dom";

const UnreadNotification = ({ classChange }) => {
  const notifications = new Array(15).fill(null).map((_, i) => {
    return {
      bookingId: `booking_${i}`,
      status: i % 3 === 0 ? 2 : 1, // Some entries have status 2, others have status 1
      message: `This is the message for booking ${i}.`,
      readTime: "2023-07-27T10:28:01.978Z",
      sendTime: "2023-07-27T10:28:01.978Z",
      readBy: i % 2 === 0 ? 2 : 1, // Some entries have readBy 2, others have readBy 1
    };
  });

  return (
    <div className="notification_container">
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end"
      >
        <PerfectScrollbar className="widget-media dz-scroll p-3 unread-notif-panel">
          <ul className="timeline">
            {notifications?.map((notification, index) => (
              <li key={index}>
                <div className="timeline-panel">
                  <div className={`media me-2 ${classChange}`}>
                    <i className="fa fa-home" />
                  </div>
                  <div className="media-body">
                    <h6 className="mb-1">{notification?.message}</h6>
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
