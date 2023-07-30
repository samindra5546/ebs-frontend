import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import logo from "../../../images/logo/logo-full.svg";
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

// change password form schema
const defaultPasswordChangeSchema = yup
  .object({
    newPassword: yup
      .string()
      .required("Please enter your password.")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*[\]{}()?"\\,><':;|_~`=+-])[a-zA-Z\d!@#$%^&*[\]{}()?"\\,><':;|_~`=+-]{8,99}$/,
        "Must contain at least 8 Characters, 1 Uppercase, 1 Lowercase, 1 Special Character, and 1 Number"
      ),
    confirmPassword: yup
      .string()
      .required("Please re-type your password.")
      .oneOf([yup.ref("newPassword")], "Your passwords do not match."),
  })
  .required();

const ChangeDefaultPassword = () => {
  //react query client
  const queryClient = useQueryClient();

  //react hook form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(defaultPasswordChangeSchema),
  });

  //react hook form handler
  const onSubmit = (data) => {
    mutate(data);
  };

  //Default password change mutation
  const { mutate, isLoading } = useMutation(
    (payload) =>
      basicAxiosInstance.post("/api/User/ChangeUserOwnPassword", payload),
    {
      onSuccess: (response) => {
        setAccessToken(response?.data?.data?.jwtToken);
        setRefreshToken(response?.data?.data?.refreshToken);
        notifySuccess(response?.data?.message);
        queryClient.resetQueries();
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
        <div className="bg-img-fix overflow-hidden login-background">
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
                    <h3 className="form-title mb-3">
                      Change your default password
                    </h3>
                    <p>Enter your new password below</p>

                    {/* New Password  */}
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label d-none"
                        htmlFor="val-newPassword"
                      >
                        New Password
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="password"
                          className="form-control"
                          id="val-newPassword"
                          name="val-newPassword"
                          placeholder="New Password"
                          {...register("newPassword")}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.newPassword?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Confirm Password  */}
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label d-none"
                        htmlFor="val-confirmPassword"
                      >
                        Confirm Password
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="password"
                          className="form-control"
                          id="val-confirmPassword"
                          name="val-confirmPassword"
                          placeholder="Confirm Password"
                          {...register("confirmPassword")}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.confirmPassword?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* action button  */}
                    <div className="form-group text-left mb-5">
                      <button
                        type="submit"
                        className="btn btn-primary dz-xs-flex m-r5"
                        disabled={isLoading}
                      >
                        {isLoading ? "Submiting..." : "Submit"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
              <div className="col-lg-12 text-center copyright-notice">
                <span>
                  © Copyright by&nbsp;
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

export default ChangeDefaultPassword;
