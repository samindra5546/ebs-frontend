import { yupResolver } from "@hookform/resolvers/yup";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import Select from "react-select";
import JoditEditor from "jodit-react";

const StepOne = ({ nextStep, formData, setFormData }) => {
  const [organizationId, setOrganizationId] = useState("");
  const [overviewEditorData, setOverviewEditorData] = useState("");
  // const [checked, setChecked] = useState(false);

  const handleChange = () => {
    // console.log("checked before", checked);
    // setChecked(!checked);
    // console.log("checked after", checked);
    // if (checked == false) {
    //   setFormData({ ...formData, locationTourFor: "S.A." });
    // } else {
    //   setFormData({ ...formData, locationTourFor: "" });
    // }

    console.log("formData.hajjOrUmrah", formData.hajjOrUmrah);

    if (formData.hajjOrUmrah == false) {
      setFormData({
        ...formData,
        hajjOrUmrah: !formData.hajjOrUmrah,
        locationTourFor: "S.A.",
        tourDirection: "Outbound",
      });
    } else {
      setFormData({
        ...formData,
        hajjOrUmrah: !formData.hajjOrUmrah,
        locationTourFor: "",
        tourDirection: "",
      });
    }
  };

  //organization create schema
  const org_schema = yup
    .object({
      packageName: yup
        .string()
        .trim()
        .required("Package Name required")
        .max(200, "Package Name should be less than 200 characters"),
      tourCode: yup
        .string()
        .trim()
        .required("Tour Code required")
        .max(5, "Package Code should not more than 5 characters"),
      locationTourFor: yup
        .string()
        .trim()
        .required("Location Tour For required"),
      tourDirection: yup.string().trim().required("Tour Direction required"),
      // packageCategory: yup.string().trim().required("packageCategory required"),
      // packageMode: yup.string().trim().required("packageMode required"),
      // packageTag: yup.string().trim().required("packageTag required"),
      // suitableFor: yup.string().trim().required("suitableFor required"),
      // travelMode: yup.string().trim().required("Travel Mode required"),
      // noOfDaysAndNights: yup
      //   .string()
      //   .trim()
      //   .required("No Of Days And Nights required"),
      // startFrom: yup.string().trim().required("From required"),
      // startTo: yup.string().trim().required("To required"),
      // selectionOfDays: yup
      //   .string()
      //   .trim()
      //   .required("Selection Of Days required"),
      // Overview: yup.string().trim().required("Overview required"),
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
    defaultValues: { formData },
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
    setFormData({ ...formData, ...data, overview: overviewEditorData });

    console.log("formData.overview", formData.overview);
    console.log("formData", formData);
    console.log("overviewEditorData", overviewEditorData);
    nextStep();
  };

  const editor = useRef(null);
  const handleEditorChange = (data) => {
    setOverviewEditorData(data);
  };

  return (
    <div>
      {/* <p>{checked.toString()}</p> */}
      <p>{formData.hajjOrUmrah.toString()}</p>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Package Name
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Package Name"
                  defaultValue={formData.packageName}
                  {...register("packageName")}
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.packageName?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Hajj/Umrah
                <span className="text-danger ps-1"></span>
              </label>
              <div className="col-lg-6 form-check form-switch">
                <input
                  style={{ marginLeft: "-20px" }}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="isActive"
                  checked={formData.hajjOrUmrah}
                  onChange={handleChange}
                  // checked={field.value}
                  // {...field}
                />
                {/* {errors && (
                  <p className="text-danger m-0">
                    {errors.hajjOrUmrah?.message}
                  </p>
                )} */}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Tour Code
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Tour Code"
                  defaultValue={formData.tourCode}
                  {...register("tourCode")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.tourCode?.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Location/Tour for
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Location/Tour for"
                  defaultValue={formData.locationTourFor}
                  {...register("locationTourFor")}
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.locationTourFor?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Tour Direction
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select
                  name="tourDirection"
                  className="form-select"
                  {...register("tourDirection")}
                  defaultValue={formData.tourDirection}
                >
                  <option value="">--select--</option>
                  <option value="Inbound">Inbound</option>
                  <option value="Outbound">Outbound</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.tourDirection?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Package Category
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select
                  name="packageCategory"
                  className="form-select"
                  {...register("packageCategory")}
                >
                  <option value="Package Category 1">Package Category 1</option>
                  <option value="Package Category 2">Package Category 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.packageCategory?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Package Mode
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="packageMode" className="form-select">
                  <option value="packageMode 1">packageMode 1</option>
                  <option value="packageMode 2">packageMode 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.packageMode?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Sales Channel
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="salesChannel" className="form-select">
                  <option value="Sales Channel 1">Sales Channel 1</option>
                  <option value="Sales Channel 2">Sales Channel 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.salesChannel?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Suitable For
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="suitableFor" className="form-select">
                  <option value="suitableFor 1">suitableFor 1</option>
                  <option value="suitableFor 2">suitableFor 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.suitableFor?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Travel Mode
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="travelMode" className="form-select">
                  <option value="travelMode 1">travelMode 1</option>
                  <option value="travelMode 2">travelMode 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.travelMode?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                No of Days & Nights
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="suitableFor" className="form-select">
                  <option value="suitableFor 1">suitableFor 1</option>
                  <option value="suitableFor 2">suitableFor 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.suitableFor?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Start From
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="date"
                  className="form-control"
                  defaultValue={formData.startFrom}
                  {...register("startFrom")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.startFrom?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Selection of Days
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <select name="suitableFor" className="form-select">
                  <option value="suitableFor 1">suitableFor 1</option>
                  <option value="suitableFor 2">suitableFor 2</option>
                </select>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.suitableFor?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Start To
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6">
                <input
                  type="date"
                  className="form-control"
                  defaultValue={formData.startTo}
                  {...register("startTo")}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.startTo?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-6">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label">
                Status
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-6 form-check form-switch">
                <input
                  style={{ marginLeft: "-20px" }}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="isActive"
                  // checked={field.value}
                  // {...field}
                />
                {errors && (
                  <p className="text-danger m-0">{errors.status?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Package Tag
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                <Select
                  isMulti
                  options={[
                    { value: "chocolate", label: "Chocolate" },
                    { value: "strawberry", label: "Strawberry" },
                    { value: "vanilla", label: "Vanilla" },
                  ]}
                  className="basic-multi-select"
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.packageTag?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Selection of Days
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                <Select
                  isMulti
                  options={[
                    { value: "Sat", label: "Sat" },
                    { value: "Sun", label: "Sun" },
                    { value: "Mon", label: "Mon" },
                  ]}
                  className="basic-multi-select"
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors.packageTag?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-xl-12">
            <div className="form-group mb-3 row">
              <label className="col-lg-2 col-form-label">
                Overview
                <span className="text-danger ps-1">*</span>
              </label>
              <div className="col-lg-9">
                <JoditEditor
                  ref={editor}
                  config={{
                    minHeight: 350,
                    uploader: {
                      insertImageAsBase64URI: true,
                    },
                  }}
                  value={overviewEditorData}
                  onBlur={(newContent) => handleEditorChange(newContent)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row">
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
