import { yupResolver } from "@hookform/resolvers/yup";
import JoditEditor from "jodit-react";
import React, { useState } from "react";
import { Form, Card, Button } from "react-bootstrap";
import { useFieldArray, useForm } from "react-hook-form";
import * as yup from "yup";

const StepTwo = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const [error, setError] = useState(false);

  console.log("s2 formData", formData);

  //organization create schema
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

  const { fields, append, remove } = useFieldArray({
    control,
    name: "formData.list",
  });

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-form-label">
                Overview
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="">
                <JoditEditor
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.overview?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Inclusion
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                <JoditEditor
                  // ref={editor}
                  config={{
                    minHeight: 250,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.inclusion?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div> */}

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-form-label">
                Inclusion
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="">
                <JoditEditor
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.inclusion?.message}</p>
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
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.exclusion?.message}</p>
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
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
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
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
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
                  // ref={editor}
                  config={{
                    minHeight: 200,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value=""
                  // onBlur={(newContent) => handleEditorChange(newContent)}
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

        <h4 className="mt-3">More Information</h4>

        <div className="row">
          <div className="col-lg-4">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Number of Customer (Adult)
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-6">
                  <select name="adultMin" className="form-select">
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
                  <select name="adultMax" className="form-select">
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
                  <select name="childMin" className="form-select">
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
                  <select name="childMax" className="form-select">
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
                  <select name="infantMin" className="form-select">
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
                  <select name="infantMax" className="form-select">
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
                  <select name="suitableCustomerNumber" className="form-select">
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

          <div className="col-lg-6">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                Attach Brochure
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select name="childMin" className="form-select">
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
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-lg-12 col-form-label">
                You Might Like Package List
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="row">
                <div className="col-lg-12">
                  <select name="mightLikePackage" className="form-select">
                    <option value="">Select</option>
                    <option value="mightLikePackage 1">
                      mightLikePackage 1
                    </option>
                    <option value="mightLikePackage 2">
                      mightLikePackage 2
                    </option>
                  </select>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.mightLikePackage?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="row">
          hello
          {fields.map((field, index) => (
            <div className="box" key={field.id}>
              <div>
                <input
                  placeholder="Enter First Name"
                  {...register(`formData.list.${index}.firstName`)}
                />
              </div>
              <div>
                <input
                  className="ml10"
                  placeholder="Enter Last Name"
                  {...register(`formData.list.${index}.lastName`)}
                />
              </div>
              <div className="btn-box">
                {fields.length !== 1 && (
                  <button className="mr10" onClick={() => remove(index)}>
                    Remove
                  </button>
                )}
                {fields.length - 1 === index && (
                  <button
                    onClick={() => append({ firstName: "", lastName: "" })}
                  >
                    Add
                  </button>
                )}
              </div>
            </div>
          ))}
        </div> */}

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row gap-2">
              <div className="col-lg-8 ms-auto d-flex gap-1">
                <Button variant="secondary" onClick={prevStep}>
                  Previous
                </Button>

                <Button variant="primary" type="submit">
                  Continue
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
