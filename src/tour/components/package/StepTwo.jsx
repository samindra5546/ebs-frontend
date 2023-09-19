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
      inclusion: yup
        .string()
        .trim()
        .required("Inclusion required")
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
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                facility
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                {/* <textarea
                  placeholder="Booking Steps"
                  className="form-txtarea form-control"
                  rows="3"
                  name="overview"
                ></textarea> */}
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
                  <p className="text-danger m-0">{errors.facility?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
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
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Exclusion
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
                  <p className="text-danger m-0">{errors.exclusion?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Inclusion
                <span className="text-danger ps-1"></span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Write inclusion list here"
                  defaultValue={formData.inclusion}
                  {...register("inclusion")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.inclusion?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Exclusion
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Write exclusion list here"
                  defaultValue={formData.exclusion}
                  {...register("exclusion")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.exclusion?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div> */}

        <h4>Option Details</h4>
        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Option Title 01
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

          <div className="col-xl-3">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Person
                <span className="text-danger ps-1"></span>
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

          <div className="col-xl-3">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Package Price
                <span className="text-danger ps-1"></span>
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
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Option Description
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Package Name"
                  defaultValue={formData.optionDescription}
                  {...register("optionDescription")}
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.optionDescription?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          hello
          {fields.map((field, index) => (
            <div className="box" key={field.id}>
              <div>
                <input
                  placeholder="Enter First Name"
                  {...register(`formData.list.${index}.firstName`)}
                  // defaultValue={formData.list[index].firstName}
                />
              </div>
              <div>
                <input
                  className="ml10"
                  placeholder="Enter Last Name"
                  {...register(`formData.list.${index}.lastName`)}
                  // defaultValue={formData.list[index].lastName}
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

export default StepTwo;
