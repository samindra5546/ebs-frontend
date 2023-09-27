import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";

import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import tourAxiosInstance from "../../tour-api/tourAxiosInstance";
import { toast } from "react-toastify";

const GeneralPolicy = () => {
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [generalPolicyId, setGeneralPolicyId] = useState("");
  const [allGeneralPolicyType, setAllGeneralType] = useState([]);
  const [singleGeneralPolicy, setSingleGeneralPolicy] = useState({});

  const cpSchema = yup
    .object({
      fieldName: yup
        .string()
        .trim()
        .required("field name is required")
        .max(100, "field name should be less than 100 characters"),

      percentageDetails: yup
        .number()
        .required("percentage details is required")
        .typeError("Must be a number")
        .min(0, " percentage cannot be negative")
        .max(100, " percentage cannot exceed 100%"),
      isActive: yup.boolean(),
    })
    .required();

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(cpSchema),
  });

  const setFormValues = (data) => {
    clearErrors();
    setValue("fieldName", data.fieldName);

    setValue("percentageDetails", data.percentageDetails);
    setValue("isActive", data.isActive);
    setFocus("fieldName");
  };

  const onSubmit = (data) => {
    if (childPolicyId) {
      cpUpdateMutate({
        ...singleChildPolicy,
        ...data,
      });
    } else {
      cpAddMutate({
        ...data,
      });
    }
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="General Policy"
        motherMenu="Tour Configuration"
        pageContent="General Policy"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Add General Policy</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  action="#"
                  method="post"
                  onSubmit={handleSubmit(onSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-7">
                      <div className="form-group mb-5 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-fieldName"
                        >
                          Field name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-5">
                          <input
                            type="text"
                            className="form-control"
                            id="val-fieldName"
                            name="val-fieldName"
                            placeholder="Enter field name"
                            {...register("fieldName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.fieldName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-2 col-form-label"
                        htmlFor="val-percentageDetails"
                      >
                        Percentage details
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-3">
                        <input
                          type="number"
                          step="1"
                          className="form-control"
                          id="val-percentageDetails"
                          name="val-percentageDetails"
                          placeholder="Enter Percentage Details"
                          {...register("percentageDetails")}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.percentageDetails?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-4 row">
                      <label
                        className="col-lg-2 col-form-label"
                        htmlFor="val-isActive"
                      >
                        Status
                      </label>
                      <div className="col-lg-6">
                        <div className="form-check form-switch">
                          <input
                            defaultChecked
                            id="isActive"
                            className="form-check-input"
                            role="switch"
                            type="checkbox"
                            {...register("isActive")}
                          />
                          <label
                            htmlFor="isActive"
                            className="form-check-label"
                          >
                            Active
                          </label>
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.isActive?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-8 ms-auto d-flex gap-1">
                        {!generalPolicyId ? (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            //  disabled={cpLoading}
                          >
                            {/* {cpLoading ? `Saving...` : "Save"} */}
                          
                          Save
                          </button>
                        ) : (
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={cpUpdateLoading}
                          >
                            {cpUpdateLoading ? "Updating..." : "Update"}
                          </button>
                        )}
                        {generalPolicyId && (
                          <button
                            type="button"
                            className="btn btn-info"
                            onClick={() => {
                              setFormValues(singleGeneralPolicy);
                            }}
                          >
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            reset();
                            setGeneralPolicyId("");
                          }}
                          className="btn btn-danger"
                        >
                          {generalPolicyId ? "Cancel" : "Reset"}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GeneralPolicy;
