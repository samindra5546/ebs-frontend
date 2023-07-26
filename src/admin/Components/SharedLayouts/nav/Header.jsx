import React, { useEffect, useState } from "react";
import { Dropdown } from "react-bootstrap";
import { FaUserAlt } from "react-icons/fa";
import { RxSwitch } from "react-icons/rx";
import PerfectScrollbar from "react-perfect-scrollbar";

import { useNavigate, Link } from "react-router-dom";
import { useMenuContext } from "../../../../context/MenuProvider";
import ProfileMenu from "./ProfileMenu";

const Header = ({ onNote }) => {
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

  const NotificationBlog = ({ classChange }) => {
    return (
      <>
        <li>
          <div className="timeline-panel">
            <div className="media me-2">
              {/* <img alt="images" width={50} src={avatar} /> */}
            </div>
            <div className="media-body">
              <h6 className="mb-1">Dr sultads Send you Photo</h6>
              <small className="d-block">29 July 2022 - 02:26 PM</small>
            </div>
          </div>
        </li>
        <li>
          <div className="timeline-panel">
            <div className={`media me-2 ${classChange}`}>KG</div>
            <div className="media-body">
              <h6 className="mb-1">Resport created successfully</h6>
              <small className="d-block">29 July 2022 - 02:26 PM</small>
            </div>
          </div>
        </li>
        <li>
          <div className="timeline-panel">
            <div className={`media me-2 ${classChange}`}>
              <i className="fa fa-home" />
            </div>
            <div className="media-body">
              <h6 className="mb-1">Reminder : Treatment Time!</h6>
              <small className="d-block">29 July 2022 - 02:26 PM</small>
            </div>
          </div>
        </li>
      </>
    );
  };

  return (
    <div className={`header ${headerFix ? "is-fixed" : ""}`}>
      <div className="header-content">
        <nav className="navbar navbar-expand">
          <div className="collapse navbar-collapse justify-content-between">
            <div className="header-left">
              {/* <div
                className="dashboard_bar"
                style={{ textTransform: "capitalize" }}
              >
                {finalName.join(" ").length === 0
                  ? "Dashboard"
                  : finalName.join(" ") === "dashboard dark"
                  ? "Dashboard"
                  : finalName.join(" ")}
              </div> */}
              <div
                className="dashboard_bar"
                style={{ textTransform: "capitalize" }}
              >
                Banani
              </div>
            </div>
            <div className="navbar-nav header-right">
              <div className="nav-item d-flex align-items-center row gap-3">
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
              </div>

              {/* right side bar  */}

              <div className="dz-side-menu">
                <Dropdown as="li" className="nav-item dropdown d-md-none">
                  <Dropdown.Toggle
                    className="nav-link  ai-icon i-false c-pointer"
                    variant=""
                    as="a"
                  >
                    <RxSwitch className="" />
                  </Dropdown.Toggle>
                  <Dropdown.Menu
                    align="	right"
                    className="mt-4 dropdown-menu dropdown-menu-end"
                  >
                    {/* <PerfectScrollbar className="widget-media dz-scroll p-3 height380"> */}
                    <div className="d-flex gap-2 px-2">
                      <div
                        className="form-group col-md-3 p-0"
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
                      <div
                        className="form-group col-md-3 p-0"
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
                    </div>
                    {/* </PerfectScrollbar> */}
                  </Dropdown.Menu>
                </Dropdown>
                <div className="sidebar-social-link ">
                  <ul className=""></ul>
                </div>
                <ul>
                  <Dropdown className="nav-item dropdown header-profile">
                    <Dropdown.Toggle
                      variant="none"
                      className="nav-link i-false c-pointer"
                    >
                      <FaUserAlt className="" />
                    </Dropdown.Toggle>
                    <Dropdown.Menu
                      align="right"
                      className="dropdown-menu dropdown-menu-end"
                    >
                      <ProfileMenu />
                    </Dropdown.Menu>
                  </Dropdown>

                  <Dropdown
                    as="li"
                    className="nav-item dropdown notification_dropdown"
                  >
                    <Dropdown.Toggle
                      className="nav-link i-false c-pointer"
                      variant=""
                      as="a"
                    >
                      <svg
                        width="40"
                        height="35"
                        viewBox="0 0 24 23"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M18.7071 8.56414C18.7071 9.74035 19.039 10.4336 19.7695 11.2325C20.3231 11.8211 20.5 12.5766 20.5 13.3963C20.5 14.215 20.2128 14.9923 19.6373 15.6233C18.884 16.3798 17.8215 16.8627 16.7372 16.9466C15.1659 17.0721 13.5937 17.1777 12.0005 17.1777C10.4063 17.1777 8.83505 17.1145 7.26375 16.9466C6.17846 16.8627 5.11602 16.3798 4.36367 15.6233C3.78822 14.9923 3.5 14.215 3.5 13.3963C3.5 12.5766 3.6779 11.8211 4.23049 11.2325C4.98384 10.4336 5.29392 9.74035 5.29392 8.56414V8.16515C5.29392 6.58996 5.71333 5.55995 6.577 4.55164C7.86106 3.08114 9.91935 2.19922 11.9558 2.19922H12.0452C14.1254 2.19922 16.2502 3.12359 17.5125 4.65728C18.3314 5.64484 18.7071 6.63146 18.7071 8.16515V8.56414ZM9.07367 19.1136C9.07367 18.642 9.53582 18.426 9.96318 18.3336C10.4631 18.2345 13.5093 18.2345 14.0092 18.3336C14.4366 18.426 14.8987 18.642 14.8987 19.1136C14.8738 19.5626 14.5926 19.9606 14.204 20.2134C13.7001 20.5813 13.1088 20.8143 12.4906 20.8982C12.1487 20.9397 11.8128 20.9407 11.4828 20.8982C10.8636 20.8143 10.2723 20.5813 9.76938 20.2125C9.37978 19.9606 9.09852 19.5626 9.07367 19.1136Z"
                          fill="#9568ff"
                        />
                      </svg>
                    </Dropdown.Toggle>
                    <Dropdown.Menu
                      align="	right"
                      className="mt-2 dropdown-menu dropdown-menu-end"
                    >
                      <PerfectScrollbar className="widget-media dz-scroll p-3 height380">
                        <ul className="timeline">
                          <NotificationBlog classChange="media-info" />
                          <NotificationBlog classChange="media-success" />
                          <NotificationBlog classChange="media-danger" />
                          <NotificationBlog classChange="media-info" />
                        </ul>
                        <div
                          className="ps__rail-x"
                          style={{ left: 0, bottom: 0 }}
                        >
                          <div
                            className="ps__thumb-x"
                            tabIndex={0}
                            style={{ left: 0, width: 0 }}
                          />
                        </div>
                        <div
                          className="ps__rail-y"
                          style={{ top: 0, right: 0 }}
                        >
                          <div
                            className="ps__thumb-y"
                            tabIndex={0}
                            style={{ top: 0, height: 0 }}
                          />
                        </div>
                      </PerfectScrollbar>
                      <Link className="all-notification" to="/notifications">
                        See all notifications <i className="ti-arrow-right" />
                      </Link>
                    </Dropdown.Menu>
                  </Dropdown>
                </ul>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
