import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { basicAxiosInstance } from "../../helper/axiosInterceptor";
import {
  getStartedState,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "../../helper/localStorage";
import logo from "../../../images/logo/logo-full.svg";
import bg6 from "../../../images/background/bg6.jpg";
import {
  notifyError,
  notifySuccess,
} from "../../Components/SharedLayouts/Toaster";

//login schema
const login_schema = yup
  .object({
    email: yup.string().required("Email is required"),
    password: yup.string().required("Password is required"),
  })
  .required();

const Login = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(login_schema),
  });
  const onSubmit = (data) => {
    mutate(data);
  };

  const {
    mutate,
    isLoading: loginLoading,
    data,
  } = useMutation(
    (payload) => basicAxiosInstance.post("/api/Login/user-login", payload),

    {
      onSuccess: (response) => {
        console.log(response);
        if (response.data.isSuccess) {
          setAccessToken(response.data.data.jwtToken);
          setRefreshToken(response.data.data.refreshToken);
          notifySuccess(response.data.message);
          queryClient.resetQueries();
          navigate("/");
        } else if (!response.data.isSuccess) {
          notifyError(response.data.message);
          queryClient.resetQueries();
          removeTokens();
        }
      },
      onError: (errors) => {
        console.log("error", errors);
        removeTokens();
        notifyError(errors.message);
      },
    }
  );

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
                            <form
                              className=" dz-form pb-3"
                              onSubmit={handleSubmit(onSubmit)}
                            >
                              <h3 className="form-title m-t0">
                                Personal Information
                              </h3>
                              <p>
                                Enter your e-mail address and your password.{" "}
                              </p>
                              <div className="form-group mb-3">
                                {/* <input name="dzName" required="" className="form-control" placeholder="User Name" type="text" /> */}
                                <input
                                  type="email"
                                  className="form-control"
                                  placeholder="Enter your e-mail"
                                  {...register("email")}
                                />
                                <p className="text-danger">
                                  {errors.email?.message}
                                </p>
                              </div>
                              <div className="form-group mb-3">
                                {/* <input name="dzName" required="" className="form-control " placeholder="Type Password" type="password" /> */}
                                <input
                                  type="password"
                                  className="form-control"
                                  placeholder="Enter your password"
                                  {...register("password")}
                                />
                                <p className="text-danger">
                                  {errors.password?.message}
                                </p>
                              </div>
                              <div className="form-group text-left mb-5">
                                <button
                                  type="submit"
                                  className="btn btn-primary dz-xs-flex m-r5"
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
                              </div>
                            </form>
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
};

export default Login;
