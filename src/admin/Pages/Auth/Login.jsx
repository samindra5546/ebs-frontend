import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { basicAxiosInstance } from "../../../helper/axiosInterceptor";
import {
  // getStartedState,
  removeTokens,
  setAccessToken,
  setRefreshToken,
} from "../../../helper/localStorage";
import logo from "../../../images/logo/logo-full.svg";
import mutationToaster from "../../../utils/mutationToaster";
import PasswordHideShow from "../../Components/Common/PasswordHideShow";

//login schema
const login_schema = yup
  .object({
    email: yup
      .string()
      .required("Email is required")
      .matches(
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/,
        "Valid email is required",
      ),
    password: yup.string().trim().required("Password is required"),
  })
  .required();

const Login = () => {
  const [passwordView, setPasswordView] = useState(false);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(login_schema),
  });
  const onSubmit = (data) => {
    mutate(data);
  };

  const watchedValue = watch("password");
  const { mutate, isLoading: loginLoading } = useMutation(
    (payload) =>
      mutationToaster(
        basicAxiosInstance.post("/api/Login/user-login", payload),
      ),
    {
      onSuccess: (response) => {
        setAccessToken(response?.data?.data?.jwtToken);
        setRefreshToken(response?.data?.data?.refreshToken);
        queryClient.resetQueries();
      },
      onError: () => {
        removeTokens();
      },
    },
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
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!passwordView ? "password" : "text"}
                          className="form-control"
                          placeholder="Password"
                          {...register("password")}
                        />

                        <PasswordHideShow
                          value={watchedValue}
                          state={passwordView}
                          setState={setPasswordView}
                        />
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
