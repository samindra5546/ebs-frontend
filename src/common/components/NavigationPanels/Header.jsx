import React, { useEffect, useLayoutEffect, useReducer, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { Dropdown } from "react-bootstrap";
import { FaBell, FaUserAlt } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { useMenuContext } from "../../../context/MenuProvider";
import {
  notifyError,
  notifySuccess,
} from "../../../flight/components/SharedLayouts/Toaster";
import useSignalR from "../../../flight/hooks/useSignalR";
import useSignalRB2C from "../../../flight/hooks/useSignalRB2C";
import ProfileMenu from "./ProfileMenu";
import UnreadNotification from "./UnreadNotification";

// REDUCER LOGICS
function pushNotificationReducer(state, action) {
  let slicedNotifications;

  switch (action.type) {
    case "SET_INITIAL_NOTIFICATIONS":
      return {
        unreadNotifications: action.payload?.data,
        unreadCount: action.payload?.totalRecords,
      };

    case "ADD_NOTIFICATION":
      slicedNotifications = state.unreadNotifications?.slice(0, 19);
      return {
        unreadNotifications: [action.payload, ...slicedNotifications],
        unreadCount: state.unreadCount + 1,
      };

    default:
      return state;
  }
}

const initialState = {
  unreadNotifications: [],
  unreadCount: 0,
};

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [headerFix, setHeaderFix] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHeaderFix(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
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

  const [{ unreadNotifications, unreadCount }, dispatch] = useReducer(
    pushNotificationReducer,
    initialState,
  );

  const notifyConn = useSignalR();
  const b2cNotification = useSignalRB2C();

  const {
    data: { data: notificationData } = {},
    refetch: refetchUnreadNotifications,
  } = useQuery([
    "/api/PushNotification/GetAll?PushNotificationType=3&PageNumber=1&PageSize=20",
  ]);

  useLayoutEffect(() => {
    dispatch({ type: "SET_INITIAL_NOTIFICATIONS", payload: notificationData });
  }, [notificationData]);

  const handlePushNotification = (notification) => {
    if ([1, 3].includes(notification?.status)) {
      notifySuccess(`${notification?.message}`);
    } else {
      notifyError(`${notification?.message}`);
    }

    dispatch({ type: "ADD_NOTIFICATION", payload: notification });
  };

  useLayoutEffect(() => {
    notifyConn?.on("PushNotification", handlePushNotification);
  }, [notifyConn]);

  useLayoutEffect(() => {
    b2cNotification?.on("PushNotification", handlePushNotification);
  }, [b2cNotification]);

  return (
    <div
      className={`header ${headerFix || pathname === "/" ? "is-fixed" : ""}`}
    >
      <div className="header-content">
        <nav className="navbar navbar-expand">
          <div className="collapse navbar-collapse justify-content-between">
            <div className="header-left">
              <div className="dashboard_bar text-capitalize">Banani</div>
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
                    {!moduleData?.length ? (
                      <option value="">No Modules</option>
                    ) : (
                      moduleData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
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
                    {!servicesData?.length ? (
                      <option value="">No Services</option>
                    ) : (
                      servicesData?.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))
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
