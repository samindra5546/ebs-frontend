import { yupResolver } from "@hookform/resolvers/yup";
import React, { useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";

const StepTwo = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const [error, setError] = useState(false);

  //organization create schema
  const org_schema = yup
    .object({
      age: yup
        .number()
        .nullable()
        .transform((_, val) => (val !== "" ? Number(val) : null)),
      email: yup
        .string()
        .trim()
        .email("Must enter valid email")
        .required("Email is required")
        .max(200, "Email should be less than 200 characters"),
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

  const onSubmit = (data) => {
    setFormData({ ...formData, ...data });
    nextStep();
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-orgname">
                Age
                <span className="text-danger ps-1"></span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter first name"
                  defaultValue={formData.age}
                  {...register("age")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.age?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-orgname">
                Email
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter email"
                  defaultValue={formData.email}
                  {...register("email")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.email?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                <Button variant="secondary" onClick={prevStep}>
                  Previous
                </Button>

                <Button variant="primary" type="submit">
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
};

export default StepTwo;
