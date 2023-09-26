import React from "react";
import { Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const StepFour = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const { packageName, tourCode } = formData;

  const org_schema = yup
    .object({
      // inclusion: yup
      //   .string()
      //   .trim()
      //   .required("Inclusion required")
      //   .max(200, "Inclusion should be less than 200 characters"),
      // exclusion: yup
      //   .string()
      //   .trim()
      //   .required("Exclusion required")
      //   .max(200, "Exclusion should be less than 200 characters"),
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
    control,
  } = useForm({
    mode: "all",
    resolver: yupResolver(org_schema),
    defaultValues: { formData },
  });

  const onSubmit = (data) => {
    setFormData({ ...formData, ...data });

    console.log("data", data);
    console.log("formData", formData);
    nextStep();
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Refund Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select name="refundPolicy" className="form-select">
                    <option value="">Select</option>
                    <option value="refundPolicy 1">refundPolicy 1</option>
                    <option value="refundPolicy 2">refundPolicy 2</option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.refundPolicy?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Child Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select name="childPolicy" className="form-select">
                    <option value="">Select</option>
                    <option value="childPolicy 1">childPolicy 1</option>
                    <option value="childPolicy 2">childPolicy 2</option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.childPolicy?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Other Policy
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select name="otherPolicy" className="form-select">
                    <option value="">Select</option>
                    <option value="otherPolicy 1">otherPolicy 1</option>
                    <option value="otherPolicy 2">otherPolicy 2</option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.otherPolicy?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <h4 className="mt-3">Payment Details</h4>
        <hr />

        <div>
          <div className="row">
            <div className="offset-lg-3 col-lg-6 card border py-2">
              <div className="d-flex justify-content-between">
                <h4>Package Net Price :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Default Mark Up% :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Package Price (Default Markup) :</h4>
                <h4>12000 BDT</h4>
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Current Markup :</h4>
                <input type="text" />
              </div>

              <div className="d-flex justify-content-between mt-2">
                <h4>Package Sales Price (Web) :</h4>
                <h4>12000 BDT</h4>
              </div>

              <div className="d-flex justify-content-between">
                <h4>Discount in Web :</h4>
                <input type="text" />
              </div>

              <hr />

              <div className="d-flex justify-content-between">
                <h4>Discounted Package Sales Price (Web) :</h4>
                <h4>12000 BDT</h4>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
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

export default StepFour;
