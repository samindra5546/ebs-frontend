import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
import logo from "../../../images/logo/logo-full.svg";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import {
  notifyError,
  notifySuccess,
} from "../../Components/SharedLayouts/Toaster";
import { basicAxiosInstance } from "../../helper/axiosInterceptor";
import {
  // getStartedState,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "../../helper/localStorage";
import { useState } from "react";

//login schema
const login_schema = yup
  .object({
    email: yup
      .string()
      .required("Email is required")
      .matches(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/,
        "Valid email is required"
      ),
    password: yup.string().trim().required("Password is required"),
  })
  .required();

const Login = () => {
  const [passwordView, setPasswordView] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(login_schema),
  });
  const onSubmit = (data) => {
    mutate(data);
  };

  const { mutate, isLoading: loginLoading } = useMutation(
    (payload) => basicAxiosInstance.post("/api/Login/user-login", payload),
    {
      onSuccess: (response) => {
        setAccessToken(response?.data?.data?.jwtToken);
        setRefreshToken(response?.data?.data?.refreshToken);
        notifySuccess(response?.data?.message);
        queryClient.resetQueries();
        //  if(response?.data?.data?.isPasswordUpdatedByUser){
        //     setAccessToken(response?.data?.data?.jwtToken);
        //     setRefreshToken(response?.data?.data?.refreshToken);
        //     notifySuccess(response?.data?.message);
        //     queryClient.resetQueries();
        //  }else{

        //   setAccessTokenForChangeDefaultPassword(response?.data?.data);

        //   navigate("/login/change-default-password")
        //   notifySuccess(response?.data?.message);
        //   queryClient.resetQueries();
        //  }
      },
      onError: (errors) => {
        removeTokens();
        notifyError(errors.response.data.message);
      },
    }
  );

  return (
    <div className="page-wraper">
      <div className="browse-job login-style3">
        <div
          className="bg-img-fix overflow-hidden login-background"
          // style={{ background: "#fff url(" + bg + ")", height: "100vh" }}
        >
          <div className="row gx-0">
            <div className="col-xl-4 col-lg-5 col-md-6 col-sm-12 login-panel">
              <div className="login-form style-2">
                <div className="card-body">
                  <div className="logo-header">
                    <img
                      src={logo}
                      alt="brand-logo"
                      className="width-230 mCS_img_loaded"
                    />
                  </div>
                  <form
                    className=" dz-form pb-3"
                    onSubmit={handleSubmit(onSubmit)}
                  >
                    <h3 className="form-title m-t0">Login Information</h3>
                    <p>Enter your e-mail address and password.</p>
                    <div className="form-group mb-3">
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        {...register("email")}
                      />
                      <p className="text-danger">{errors.email?.message}</p>
                    </div>
                    <div className="form-group mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type={!passwordView ? "password" : "text"}
                          className="form-control"
                          placeholder="Password"
                          {...register("password")}
                        />
                        <div
                          className="show-hide-password bg-white p-2"
                          onClick={() => setPasswordView(!passwordView)}
                        >
                          {passwordView ? (
                            <AiFillEye className="fs-3 text-primary" />
                          ) : (
                            <AiFillEyeInvisible className="fs-3 text-primary" />
                          )}
                        </div>
                      </div>
                      <p className="text-danger">{errors.password?.message}</p>
                    </div>
                    <div className="form-group text-left mb-5">
                      <button
                        type="submit"
                        className="btn btn-primary dz-xs-flex m-r5"
                        disabled={loginLoading}
                      >
                        {loginLoading ? "Logging..." : "Login"}
                      </button>
                      {/* <span className="form-check d-inline-block ms-2">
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
                                </span> */}
                    </div>
                  </form>
                </div>
              </div>
              <div className="col-lg-12 text-center copyright-notice">
                <span>
                  © Copyright by{" "}
                  <strong className="text-primary">FirstTrip 2023</strong>. All
                  rights reserved.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
