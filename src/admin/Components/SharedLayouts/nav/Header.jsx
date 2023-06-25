import React, { useEffect, useState } from "react";
import { Dropdown } from "react-bootstrap";
import { FaUserAlt } from "react-icons/fa";
import { RxSwitch } from "react-icons/rx";

import { useNavigate } from "react-router-dom";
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
                  <Dropdown
                    as="li"
                    className="nav-item dropdown header-profile"
                  >
                    <Dropdown.Toggle
                      variant=""
                      as="a"
                      className="nav-link i-false c-pointer"
                    >
                      {/* <img src={profile} width={20} alt="" /> */}
                      <FaUserAlt className="" />
                    </Dropdown.Toggle>
                    <Dropdown.Menu
                      align="right"
                      className="dropdown-menu dropdown-menu-end"
                    >
                      <ProfileMenu />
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
