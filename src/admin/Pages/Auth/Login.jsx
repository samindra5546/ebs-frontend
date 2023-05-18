import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import logo from "../../../images/logo/logo-full.svg";
import bg6 from "../../../images/background/bg6.jpg";
import { ThemeContext } from "../../../context/ThemeContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { changeBackground } = useContext(ThemeContext);
  useEffect(() => {
    changeBackground({ value: "dark", label: "Dark" });
  }, [location.pathname, changeBackground]);

  return (
    <div className="page-wraper">
      <div className="browse-job login-style3">
        <div
          className="bg-img-fix overflow-hidden"
          style={{ background: "#fff url(" + bg6 + ")", height: "100vh" }}
        >
          <div className="row gx-0">
            <div className="col-xl-4 col-lg-5 col-md-6 col-sm-12 vh-100 bg-white ">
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
                        <Link to={"#"} className="logo">
                          <img
                            src={logo}
                            alt=""
                            className="width-230 mCS_img_loaded"
                          />
                        </Link>
                      </div>
                      <div className="nav nav-tabs border-bottom-0">
                        <div className="tab-content w-100" id="nav-tabContent">
                          <div
                            className="tab-pane fade active show"
                            id="nav-personal"
                          >
                            <form className=" dz-form pb-3">
                              <h3 className="form-title m-t0">
                                Personal Information
                              </h3>
                              <div className="dz-separator-outer m-b5">
                                <div className="dz-separator bg-primary style-liner"></div>
                              </div>
                              <p>
                                Enter your e-mail address and your password.{" "}
                              </p>
                              <div className="form-group mb-3">
                                {/* <input name="dzName" required="" className="form-control" placeholder="User Name" type="text" /> */}
                                <input
                                  type="email"
                                  className="form-control"
                                  placeholder="Enter your e-mail"
                                />
                              </div>
                              <div className="form-group mb-3">
                                {/* <input name="dzName" required="" className="form-control " placeholder="Type Password" type="password" /> */}
                                <input
                                  type="password"
                                  className="form-control"
                                  placeholder="Enter your password"
                                />
                              </div>
                              <div className="form-group text-left mb-5">
                                <button
                                  type="submit"
                                  className="btn btn-primary dz-xs-flex m-r5"
                                  onClick={() => navigate("/get-start")}
                                >
                                  login
                                </button>
                                <span className="form-check d-inline-block ms-2">
                                  <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="check1"
                                    name="example1"
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor="check1"
                                  >
                                    Remember me
                                  </label>
                                </span>
                                {/* <Link to={"#"}  className="nav-link m-auto btn tp-btn-light btn-primary">
																	Forget Password ?
																</Link> 	 */}
                              </div>
                              {/* <div className="dz-social">
                                <h5 className="form-title fs-20">
                                  Sign In With
                                </h5>
                                <ul className="dz-social-icon dz-border dz-social-icon-lg text-white">
                                  <li>
                                    <a
                                      target="_blank"
                                      href="https://www.facebook.com/"
                                      className="fab fa-facebook-f btn-facebook"
                                    ></a>
                                  </li>
                                  <li>
                                    <a
                                      target="_blank"
                                      href="https://www.google.com/"
                                      className="fab fa-google-plus-g btn-google-plus"
                                    ></a>
                                  </li>
                                  <li>
                                    <a
                                      target="_blank"
                                      href="https://www.linkedin.com/"
                                      className="fab fa-linkedin-in btn-linkedin"
                                    ></a>
                                  </li>
                                  <li>
                                    <a
                                      target="_blank"
                                      href="https://twitter.com/"
                                      className="fab fa-twitter btn-twitter"
                                    ></a>
                                  </li>
                                </ul>
                              </div> */}
                            </form>
                            {/* <div className="text-center bottom">
                              <NavLink
                                to="/page-register"
                                className="btn btn-primary button-md btn-block"
                              >
                                Create an account
                              </NavLink>
                            </div> */}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="card-footer">
                      <div className=" bottom-footer clearfix m-t10 m-b20 row text-center">
                        <div className="col-lg-12 text-center">
                          <span>
                            {" "}
                            © Copyright by{" "}
                            <b className="text-white">FirstTrip </b>
                            2023 All rights reserved.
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
  );
}

export default Login;
