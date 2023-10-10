import React from "react";
import { useState } from "react";
import { Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import JoditEditor from "jodit-react";

const StepThree = ({
  nextStep,
  handleFormData,
  prevStep,
  formData,
  setFormData,
}) => {
  const [isItineraryShown, setIsItineraryShown] = useState(false);

  const checkboxHandler = () => {
    setIsItineraryShown(!isItineraryShown);
  };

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
    // setFormData({ ...formData, ...data });

    // console.log("data", data);
    // console.log("formData", formData);

    setFormData((prev) => ({ ...prev, stepTwo: data }));

    console.log("st-------------3", formData);
    nextStep();
  };

  return (
    <>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h3>Itinerary</h3>
              </div>
              <div>
                <div className=" form-check form-switch">
                  <input
                    style={{ marginLeft: "-20px" }}
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={isItineraryShown}
                    onChange={checkboxHandler}
                  />
                </div>
              </div>
            </div>

            {isItineraryShown && (
              <div>
                <hr />
                <div className="row">
                  <div className="col-lg-6">
                    <div className="form-group mb-3 row">
                      <label className="col-form-label">
                        Select Day
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Select Day"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="form-group mb-3 row">
                      <label className="col-form-label">
                        Itinerary Tittle
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Tour Code"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-6">
                    <div className="form-group mb-3">
                      <label className="col-lg-12 col-form-label">
                        Element
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="row">
                        <div className="col-lg-12">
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
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="form-group mb-3">
                      <label className="col-lg-12 col-form-label">
                        Start
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="row">
                        <div className="col-lg-6">
                          <input
                            type="date"
                            className="form-control"
                            placeholder="From"
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.sFrom?.message}
                            </p>
                          )}
                        </div>

                        <div className="col-lg-6">
                          <input
                            type="date"
                            className="form-control"
                            placeholder="To"
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.sTo?.message}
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
                      <label className="col-form-label">
                        Itinerary Description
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
                            {errors.itineraryDes?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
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

export default StepThree;
