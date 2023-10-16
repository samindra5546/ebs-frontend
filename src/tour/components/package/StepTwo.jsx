import { yupResolver } from "@hookform/resolvers/yup";
import JoditEditor from "jodit-react";
import React, { useRef, useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import * as yup from "yup";

const StepTwo = ({
  nextStep,
  handleFormData,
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
      inclusion: yup
        .string()
        .trim()
        .required("Inclusion required")
        .max(200, "Inclusion should be less than 200 characters"),
      packageOverview: yup
        .string()
        .trim()
        .required("Overview required")
        .max(200, "Inclusion should be less than 200 characters"),
      exclusion: yup
        .string()
        .trim()
        .required("Exclusion required")
        .max(200, "Exclusion should be less than 200 characters"),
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
    // resolver: yupResolver(packageStepTwoSchema),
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

    console.log({ data });

    setFormData((prev) => ({ ...prev, stepTwo: data }));

    console.log("st-------------2", formData);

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
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="mb-5">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={packageOverviewEditorData}
                      onBlur={(newContent) =>
                        handleEditorPackageOverview(newContent)
                      }
                    />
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
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={formData?.inclusion}
                      onBlur={(newContent) => handleEditorInclusion(newContent)}
                    />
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
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={formData?.exclusion}
                      onBlur={(newContent) => handleEditorExclusion(newContent)}
                    />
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
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={formData?.travelTips}
                      onBlur={(newContent) =>
                        handleEditorTravelTips(newContent)
                      }
                    />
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
                    <span className="text-danger ps-1"></span>
                  </label>
                  <div className="">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={formData?.additionalInformation}
                      onBlur={(newContent) =>
                        handleEditorAdditionalNote(newContent)
                      }
                    />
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
                    <span className="text-danger ps-1"></span>
                  </label>
                  <div className="">
                    <JoditEditor
                      config={{
                        minHeight: 200,
                        uploader: {
                          insertImageAsBase64URI: true,
                        },
                      }}
                      value={formData?.disclaimer}
                      onBlur={(newContent) =>
                        handleEditorDisclaimer(newContent)
                      }
                    />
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
