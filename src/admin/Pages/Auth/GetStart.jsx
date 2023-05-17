import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
// image
import logo from "../../../images/logo/logo-full.svg";
import bg6 from "../../../images/background/bg6.jpg";
import Select from "react-select";
import { ThemeContext } from "../../../context/ThemeContext";

const organization = [{ value: "us-bangla", label: "Us Bangla Group" }];
const company = [
  { value: "first-trip", label: "First Trip" },
  { value: "triplover", label: "Triplover" },
  { value: "travelchamp", label: "Travel Champ" },
];
const branch = [
  { value: "uttara-dhaka", label: "Uttara, Dhaka" },
  { value: "banani-dhaka", label: "Banani, Dhaka" },
  { value: "dhanmondi-dhaka", label: "Mirpur, Dhaka" },
  { value: "dhanmondi-dhaka", label: "Dhanmondi, Dhaka" },
  { value: "jalabad-sylhet", label: "Jalalbad, Sylhet" },
];

function GetStart() {
  const navigate = useNavigate();
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  const location = useLocation();
  const { changeBackground } = useContext(ThemeContext);
  useEffect(() => {
    changeBackground({ value: "dark", label: "Dark" });
  }, [location.pathname, changeBackground]);

  return (
    <>
      <div className="page-wraper">
        <div className="browse-job login-style3">
          <div
            className="bg-img-fix overflow-hidden"
            style={{ background: "#fff url(" + bg6 + ")", height: "100vh" }}
          >
            <div className="row gx-0">
              <div className="col-xl-4 col-lg-5 col-md-6 col-sm-12 vh-100 bg-white">
                <div
                  id="mCSB_1"
                  className="mCustomScrollBox mCS-light mCSB_vertical mCSB_inside"
                  style={{ maxHeight: "653px" }}
                >
                  <div
                    id="mCSB_1_container"
                    className="mCSB_container"
                    style={{
                      position: "relative",
                      top: "0",
                      left: "0",
                      dir: "ltr",
                    }}
                  >
                    <div className="login-form style-2">
                      <div className="card-body">
                        <div className="logo-header">
                          <Link to="/login" className="logo">
                            <img
                              src={logo}
                              alt=""
                              className="width-230 mCS_img_loaded"
                            />
                          </Link>
                        </div>
                        <nav className="nav nav-tabs border-bottom-0">
                          <div
                            className="tab-content w-100"
                            id="nav-tabContent"
                          >
                            <div className="tab-pane active show fade">
                              {/* {props.errorMessage && (
                                <div className="">{props.errorMessage}</div>
                              )}
                              {props.successMessage && (
                                <div className="">{props.successMessage}</div>
                              )} */}
                              <form className="dz-form py-2">
                                <h3 className="form-title">Select your role</h3>
                                <div className="dz-separator-outer m-b5">
                                  <div className="dz-separator bg-primary style-liner"></div>
                                </div>
                                {/* <p>Enter your personal details below: </p> */}
                                {/* <div className="form-group mt-3">
                                  <input
                                    name="dzName"
                                    required=""
                                    className="form-control"
                                    placeholder="Full Name"
                                    type="text"
                                  />
                                </div>
                                <div className="form-group mt-3">
                                  <input
                                    name="dzName2"
                                    required=""
                                    className="form-control"
                                    placeholder="Organization Name"
                                    type="text"
                                  />
                                </div>
                                <div className="form-group mt-3">
                                  <input
                                    name="dzName2"
                                    required=""
                                    className="form-control"
                                    placeholder="Company Name"
                                    type="text"
                                  />
                                </div> */}

                                <div className="form-group mt-3">
                                  <Select
                                    defaultValue={selectedOrganization}
                                    onChange={setSelectedOrganization}
                                    options={organization}
                                    placeholder="Select Organization"
                                    style={{
                                      lineHeight: "40px",
                                      color: "#7e7e7e",
                                      paddingLeft: " 15px",
                                    }}
                                  />
                                </div>
                                <div className="form-group mt-3">
                                  <Select
                                    defaultValue={selectedCompany}
                                    onChange={setSelectedCompany}
                                    options={company}
                                    placeholder="Select Company"
                                    style={{
                                      lineHeight: "40px",
                                      color: "#7e7e7e",
                                      paddingLeft: " 15px",
                                    }}
                                  />
                                </div>

                                <div className="form-group mt-3">
                                  <Select
                                    defaultValue={selectedBranch}
                                    onChange={setSelectedBranch}
                                    options={branch}
                                    placeholder="Select Branch"
                                    style={{
                                      lineHeight: "40px",
                                      color: "#7e7e7e",
                                      paddingLeft: " 15px",
                                    }}
                                  />
                                </div>
                                {/* <div className="form-group mt-3 mb-3">
																	<input name="dzName" required="" className="form-control" placeholder="Re-type Your Password" type="password" />
																</div> */}
                                {/* <div className="mb-3 mt-3">
                                  <span className="form-check float-start me-2">
                                    <input
                                      type="checkbox"
                                      className="form-check-input mt-0"
                                      id="check2"
                                      name="example1"
                                    />
                                    <label
                                      className="form-check-label d-unset"
                                      htmlFor="check2"
                                    >
                                      I agree to the
                                    </label>
                                  </span>
                                  <label>
                                    <Link to={"#"}>Terms of Service </Link>&amp;{" "}
                                    <Link to={"#"}>Privacy Policy</Link>
                                  </label>
                                </div> */}
                                <div className="form-group clearfix text-left mt-3">
                                  {/* <NavLink
                                    to="/login"
                                    className="btn btn-primary outline gray"
                                    type="button"
                                  >
                                    Back
                                  </NavLink> */}
                                  <button
                                    type="submit"
                                    className="btn btn-primary"
                                    onClick={() => navigate("/dashboard")}
                                  >
                                    Get start
                                  </button>
                                </div>
                              </form>
                            </div>
                          </div>
                        </nav>
                      </div>
                      <div className="card-footer">
                        <div className=" bottom-footer clearfix m-t10 m-b20 row text-center">
                          <div className="col-lg-12 text-center">
                            <span>
                              {" "}
                              © Copyright by
                              <a
                                href="/"
                                // target="_blank"
                                // rel="noreferrer"
                              >
                                {" "}
                                First Trip{" "}
                              </a>{" "}
                              All rights reserved.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default GetStart;
