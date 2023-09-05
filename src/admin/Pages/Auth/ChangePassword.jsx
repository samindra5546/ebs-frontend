import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import React, { Fragment } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import mutationToaster from "../../../utils/mutationToaster";
import PageTitle from "../../Components/SharedLayouts/PageTitle";

// change password form schema
const passwordChangeSchema = yup
  .object({
    oldPassword: yup.string().trim().required("Old password is required"),
    newPassword: yup
      .string()
      .required("Please enter your password.")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*[\]{}()?"\\,><':;|_~`=+-])[a-zA-Z\d!@#$%^&*[\]{}()?"\\,><':;|_~`=+-]{8,99}$/,
        "Must contain at least 8 Characters, 1 Uppercase, 1 Lowercase, 1 Special Character, and 1 Number",
      ),
    confirmPassword: yup
      .string()
      .required("Please retype your password.")
      .oneOf([yup.ref("newPassword")], "Your passwords do not match."),
  })
  .required();

// change password submit form
const ChangePassword = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(passwordChangeSchema),
  });

  const { mutate: changePassword, isLoading: isPasswordLoading } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.post("/api/User/ChangeUserOwnPassword", payload),
      ),
    {
      onSuccess: () => {
        reset();
      },
    },
  );

  const handleFormSubmit = ({ oldPassword = "", newPassword = "" }) => {
    changePassword({
      oldPassword,
      newPassword,
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Change Password" motherMenu="Profile" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Change your password</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={handleSubmit(handleFormSubmit)}
            >
              <div className="row">
                <div className="col-xl-6">
                  {/* old password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-oldPassword"
                    >
                      Old Password
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <input
                        type="password"
                        className="form-control"
                        id="val-oldPassword"
                        name="val-oldPassword"
                        placeholder="Enter Old Password"
                        {...register("oldPassword")}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.oldPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* New Password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-newPassword"
                    >
                      New Password
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <input
                        type="password"
                        className="form-control"
                        id="val-newPassword"
                        name="val-newPassword"
                        placeholder="Enter New Password"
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
                      className="col-lg-4 col-form-label"
                      htmlFor="val-confirmPassword"
                    >
                      Confirm Password
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <input
                        type="password"
                        className="form-control"
                        id="val-confirmPassword"
                        name="val-confirmPassword"
                        placeholder="Enter Confirm Password"
                        {...register("confirmPassword")}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.confirmPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* form submit actions */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-8 ms-auto d-flex gap-1">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                          isPasswordLoading || Object.keys(errors).length > 0
                        }
                      >
                        {isPasswordLoading ? "Please wait" : "Change Password"}
                      </button>
                      <button
                        type="button"
                        onClick={reset}
                        className="btn btn-danger"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ChangePassword;
