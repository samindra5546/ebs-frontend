import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";

const StepOne = ({ nextStep, formData, setFormData }) => {
  const [organizationId, setOrganizationId] = useState("");

  //organization create schema
  const org_schema = yup
    .object({
      firstName: yup
        .string()
        .trim()
        .required("firstName required")
        .max(200, "firstName should be less than 200 characters"),
      lastName: yup
        .string()
        .trim()
        .required("lastName required")
        .max(200, "lastName should be less than 200 characters"),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
    // defaultValues: values,
  });

  const { mutate: orgAddMutate, isLoading: orgLoading } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.post("/api/Organization/Add", payload),
      ),
    {
      onSuccess: () => {
        reset();
        refetch();
      },
    },
  );

  const onSubmit = (data) => {
    setFormData({ ...formData, ...data });
    nextStep();
  };

  return (
    <div>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-orgname">
                First Name
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter first name"
                  defaultValue={formData.firstName}
                  {...register("firstName")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.firstName?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-orgname">
                Last Name
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter last name"
                  defaultValue={formData.lastName}
                  {...register("lastName")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.lastName?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                {!organizationId ? (
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={orgLoading}
                  >
                    {orgLoading ? `Saving...` : "Continue"}
                  </button>
                ) : (
                  <button type="submit" className="btn btn-primary">
                    Update
                  </button>
                )}
                {organizationId && (
                  <button
                    type="button"
                    onClick={() => {
                      singleUpdate(singleOrganization);
                    }}
                    className="btn btn-info"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setSingleOrganization(null);
                    setOrganizationId(null);
                  }}
                  className="btn btn-danger"
                >
                  {organizationId ? "Cancel" : "Reset"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default StepOne;
