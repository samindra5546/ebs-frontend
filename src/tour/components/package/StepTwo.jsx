import { yupResolver } from "@hookform/resolvers/yup";
import JoditEditor from "jodit-react";
import React, { useRef, useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import * as yup from "yup";
import MyJoditEditor from "../hook-form-components/MyJoditEditor";

const StepTwo = ({
  nextStep,
  prevStep,
  formData,
  setFormData,
}) => {
  console.log("s2 formData", formData);

  const ref1 = useRef(null);
  const ref2 = useRef(null);
  const ref3 = useRef(null);
  const ref4 = useRef(null);
  const ref5 = useRef(null);

  //organization create schema
  const packageStepTwoSchema = yup
    .object({
      adultMin: yup
        .number().typeError("must be number field!")
        .required("Adult minimum age required"),
      adultMax: yup
        .number().typeError("must be number field!")
        .required("Adult maximum age required"),
      childMin: yup
        .number().typeError("must be number field!")
        .required("Child minimum age required"),
      childMax: yup
        .number().typeError("must be number field!")
        .required("Child maximum age required"),
      infantMin: yup
        .number().typeError("must be number field!")
        .required("Infant minimum age required"),
      infantMax: yup
        .number().typeError("must be number field!")
        .required("Infant maximum age required"),

      packageOverview: yup
        .string()
        .trim()
        .max(200, "Overview should be less than 200 characters"),
      inclusion: yup
        .string()
        .trim()
        .max(200, "Inclusion should be less than 200 characters"),
      exclusion: yup
        .string()
        .trim()
        .max(200, "Exclusion should be less than 200 characters"),
      additionalNote: yup
        .string()
        .trim()
        .max(200, "Additional note should be less than 200 characters"),
      disclaimer: yup
        .string()
        .trim()
        .max(200, "Disclaimer should be less than 200 characters"),
    })
    .required();

  const {
    register,
    handleSubmit,
    getFieldState,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    setError,
    formState: { errors },
    control,
  } = useForm({
    mode: "all",
    resolver: yupResolver(packageStepTwoSchema),
    defaultValues: formData,
  });

  console.log(getFieldState("packageOverview"));
  const [packageOverviewEditorData, setPackageOverviewEditorData] =
    useState("");
  const handleEditorPackageOverview = (data) => {
    setPackageOverviewEditorData(data);
  };

  const [inclusionEditorData, setInclusionEditorData] = useState("");
  const handleEditorInclusion = (data) => {
    setInclusionEditorData(data);
  };

  const [exclusionEditorData, setExclusionEditorData] = useState("");
  const handleEditorExclusion = (data) => {
    setExclusionEditorData(data);
  };

  const [travelTipsEditorData, setTravelTipsEditorData] = useState("");
  const handleEditorTravelTips = (data) => {
    setTravelTipsEditorData(data);
  };

  const [additionalNoteEditorData, setAdditionalNoteEditorData] = useState("");
  const handleEditorAdditionalNote = (data) => {
    setAdditionalNoteEditorData(data);
  };

  const [disclaimerEditorData, setDisclaimerEditorData] = useState("");
  const handleEditorDisclaimer = (data) => {
    setDisclaimerEditorData(data);
  };

  const onSubmit = (data) => {
    // setFormData({
    //   ...formData,
    //   ...data,
    //   packageOverview: packageOverviewEditorData,
    //   inclusion: inclusionEditorData,
    //   exclusion: exclusionEditorData,
    //   travelTips: travelTipsEditorData,
    //   additionalInformation: additionalNoteEditorData,
    //   disclaimer: disclaimerEditorData,
    // });

    console.log(" *************************** step 2 data: ",  data );

    setFormData((prev) => ({ ...prev, stepTwo: data }));

    nextStep();
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <h3>Package Details</h3>
            <hr />
            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Overview
                  </label>
                  <div className="mb-5">
                    <MyJoditEditor value={formData?.packageOverview ?? ""} control={control} name="packageOverview" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.packageOverview?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Inclusion
                  </label>
                  <div className="">
                  <MyJoditEditor value={formData?.inclusion ?? ""} control={control} name="inclusion" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.inclusion?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Exclusion
                  </label>
                  <div className="">
                    <MyJoditEditor value={formData?.exclusion ?? ""} control={control} name="exclusion" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.exclusion?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Travel Tips
                  </label>
                  <div className="">
                    <MyJoditEditor value={formData?.travelTips ?? ""} control={control} name="travelTips" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.travelTips?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Additional Note
                  </label>
                  <div className="">
                    <MyJoditEditor value={formData?.inclusion ?? ""} control={control} name="additionalNote" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.additionalNote?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-12">
                <div className="form-group mb-3">
                  <label className="col-form-label">
                    Disclaimer
                  </label>
                  <div className="">
                    <MyJoditEditor value={formData?.disclaimer ?? ""} control={control} name="disclaimer" />
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.disclaimer?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3>More Information</h3>
            <hr />
            <div className="row">
              <div className="col-lg-4">
                <div className="form-group mb-3">
                  <label className="col-lg-12 col-form-label">
                    Number of Customer (Adult)
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="row">
                    <div className="col-lg-6">
                      <select
                        name="adultMin"
                        className="form-select"
                        defaultValue={formData?.adultMin}
                        {...register("adultMin")}
                      >
                        <option value="">Min</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.adultMin?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-lg-6">
                      <select
                        name="adultMax"
                        className="form-select"
                        defaultValue={formData?.adultMax}
                        {...register("adultMax")}
                      >
                        <option value="">Max</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.adultMax?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="form-group mb-3">
                  <label className="col-lg-12 col-form-label">
                    Number of Customer (Child)
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="row">
                    <div className="col-lg-6">
                      <select
                        name="childMin"
                        className="form-select"
                        defaultValue={formData?.childMin}
                        {...register("childMin")}
                      >
                        <option value="">Min</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.childMin?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-lg-6">
                      <select
                        name="childMax"
                        className="form-select"
                        defaultValue={formData?.childMax}
                        {...register("childMax")}
                      >
                        <option value="">Max</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.childMax?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="form-group mb-3">
                  <label className="col-lg-12 col-form-label">
                    Number of Customer (Infant)
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="row">
                    <div className="col-lg-6">
                      <select
                        name="infantMin"
                        className="form-select"
                        defaultValue={formData?.infantMin}
                        {...register("infantMin")}
                      >
                        <option value="">Min</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.infantMin?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-lg-6">
                      <select
                        name="infantMax"
                        className="form-select"
                        defaultValue={formData?.infantMax}
                        {...register("infantMax")}
                      >
                        <option value="">Max</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.infantMax?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-6">
                <div className="form-group mb-3">
                  <label className="col-lg-12 col-form-label">
                    Suitable Customer Number
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="row">
                    <div className="col-lg-12">
                      <select
                        name="suitableCustomerNumber"
                        className="form-select"
                        defaultValue={formData?.suitableCustomerNumber}
                        {...register("suitableCustomerNumber")}
                      >
                        <option value="">Suitable Customer Number</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.adultMin?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex gap-3 float-end">
          <Button variant="primary" onClick={prevStep} className="px-5">
            Previous
          </Button>

          <Button variant="secondary" type="submit" className="px-5">
            Continue
          </Button>
        </div>
      </form>
    </>
  );
};

export default StepTwo;
