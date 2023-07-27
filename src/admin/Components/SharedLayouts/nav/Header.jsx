import React, { useEffect, useState } from "react";

import { Dropdown } from "react-bootstrap";
import { FaBell, FaUserAlt } from "react-icons/fa";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Link, useNavigate } from "react-router-dom";
import { useMenuContext } from "../../../../context/MenuProvider";
import ProfileMenu from "./ProfileMenu";
import UnreadNotification from "./UnreadNotification";

const Header = () => {
  const navigate = useNavigate();
  const [headerFix, setheaderFix] = useState(false);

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
                    className="nav-link i-false c-pointer header-nav-toggle"
                    variant=""
                    as="a"
                  >
                    <FaBell />
                  </Dropdown.Toggle>
                  <div className="notification_container">
                    <Dropdown.Menu
                      align="right"
                      className="mt-2 dropdown-menu dropdown-menu-end"
                    >
                      <PerfectScrollbar className="widget-media dz-scroll p-3 unread-notif-panel">
                        <ul className="timeline">
                          <UnreadNotification classChange="media-info" />
                          <UnreadNotification classChange="media-success" />
                          <UnreadNotification classChange="media-danger" />
                          <UnreadNotification classChange="media-info" />
                        </ul>
                      </PerfectScrollbar>
                      <div className="text-center mt-1">
                        <Link to="#">
                          See all notifications <i className="ti-arrow-right" />
                        </Link>
                      </div>
                    </Dropdown.Menu>
                  </div>
                </Dropdown>

                {/* user profile */}

                <Dropdown as="li" className="nav-item dropdown header-profile">
                  <Dropdown.Toggle
                    variant=""
                    as="a"
                    className="nav-link i-false c-pointer header-nav-toggle"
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
