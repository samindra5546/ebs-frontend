import React, { useEffect, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { Dropdown } from "react-bootstrap";
import { FaBell, FaUserAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useMenuContext } from "../../../../context/MenuProvider";
import useSignalR from "../../../../hooks/useSignalR";
import { notifyError, notifySuccess } from "../Toaster";
import ProfileMenu from "./ProfileMenu";
import UnreadNotification from "./UnreadNotification";

const Header = () => {
  const navigate = useNavigate();
  const [headerFix, setheaderFix] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifyConn = useSignalR({ endpoint: "/signalr/push-notification" });

  useEffect(() => {
    window.addEventListener("scroll", () => {
      setheaderFix(window.scrollY > 50);
    });
  }, []);

  const {
    // states
    moduleId,
    serviceId,
    moduleData,
    servicesData,

    // methods
    handleModuleIdChange,
    handleServiceIdChange,
  } = useMenuContext();

  const handleModuleChange = (id) => {
    navigate("/");
    handleModuleIdChange(id);
  };

  const handleServiceChange = (id) => {
    navigate("/");
    handleServiceIdChange(id);
  };

  const {
    data: { data: notificationData } = {},
    refetch: refetchUnreadNotifications,
  } = useQuery([
    "/api/PushNotification/GetAll?PushNotificationType=3&PageNumber=1&PageSize=20",
  ]);

  useEffect(() => {
    if (!!notificationData?.totalRecords) {
      setUnreadNotifications(notificationData?.data);
      setUnreadCount(notificationData?.totalRecords);
    }
  }, [notificationData]);

  const handlePushNotification = (notification) => {
    if ([1, 3].includes(notification?.status)) {
      notifySuccess(`${notification?.message}`);
    } else {
      notifyError(`${notification?.message}`);
    }

    setUnreadNotifications((prev) => {
      const newArr = [notification, ...prev];
      newArr.pop();
      return newArr;
    });
    setUnreadCount((prev) => prev + 1);
  };

  useEffect(() => {
    notifyConn?.on("PushNotification", handlePushNotification);
  }, [notifyConn]);

  return (
    <div className={`header ${headerFix ? "is-fixed" : ""}`}>
      <div className="header-content">
        <nav className="navbar navbar-expand">
          <div className="collapse navbar-collapse justify-content-between">
            <div className="header-left">
              <div
                className="dashboard_bar"
                style={{ textTransform: "capitalize" }}
              >
                Banani
              </div>
            </div>
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center gap-3">
                {/* module selector */}
                <div
                  className="form-group col-md-3 p-0 d-none d-md-block"
                  style={{ width: "150px" }}
                >
                  <select
                    className="form-select"
                    id="val-skill"
                    name="val-skill"
                    value={moduleId}
                    onChange={(e) => {
                      handleModuleChange(e.target.value);
                    }}
                  >
                    {!!moduleData?.length ? (
                      moduleData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
                    ) : (
                      <option value="">No Modules</option>
                    )}
                  </select>
                </div>

                {/* service selector */}
                <div
                  className="form-group col-md-3 p-0 d-none d-md-block"
                  style={{ width: "150px" }}
                >
                  <select
                    className="form-select"
                    id="val-skill"
                    name="val-skill"
                    value={serviceId}
                    onChange={(e) => handleServiceChange(e.target.value)}
                    // style={{ height: "2rem", lineHeight: "1rem" }}
                  >
                    {!!servicesData?.length ? (
                      servicesData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
                    ) : (
                      <option value="">No Services</option>
                    )}
                  </select>
                </div>

                {/* action buttons */}
                <Dropdown
                  as="li"
                  className="nav-item dropdown notification_dropdown"
                >
                  <Dropdown.Toggle
                    className="nav-link i-false c-pointer header-nav-toggle notification_toggle"
                    variant=""
                  >
                    <FaBell />
                    {!!unreadCount && (
                      <span className="badge badge-pill badge-danger notification_badge">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Dropdown.Toggle>
                  <UnreadNotification
                    notifications={unreadNotifications}
                    refetchNotification={refetchUnreadNotifications}
                  />
                </Dropdown>

                {/* user profile */}

                <Dropdown as="li" className="nav-item dropdown ">
                  <Dropdown.Toggle
                    className="nav-link i-false c-pointer header-nav-toggle"
                    variant=""
                  >
                    <FaUserAlt />
                  </Dropdown.Toggle>
                  <ProfileMenu />
                </Dropdown>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
