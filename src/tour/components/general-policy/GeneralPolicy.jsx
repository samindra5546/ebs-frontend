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
import GeneralPolicyTable from "./GeneralPolicyTable";

const GeneralPolicy = () => {
  // taking form data
  const [formData, setFormData] = useState([]);
  const staticTableData = {};
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [generalPolicyId, setGeneralPolicyId] = useState(false);
  const [allGeneralPolicyType, setAllGeneralType] = useState([]);
  const [singleGeneralPolicy, setSingleGeneralPolicy] = useState({});

  const cpSchema = yup
    .object({
      percentageDescription: yup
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
    setValue("percentageDetails", data.percentageDetails);
    setValue("isActive", data.isActive);
    setFocus("fieldName");
  };

  //get all general policies
  const {
    isLoading: allPoliciesLoading,
    refetch,
    data: allGeneralPolicies,
    isSuccess,
  } = useQuery(
    [`http://192.168.168.60:8089/api/v1/generalPolicies`],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //update general policy
  const {
    isLoading: packageCategoryUpdateLoading,
    mutate: packageCategoryUpdateMutate,
  } = useMutation(
    (payload) =>
      mutationToaster(
        tourBackEnd.put(
          "http://192.168.168.60:8089/api/v1/generalPolicies",
          payload,
        ),
      ),
    {
      onSuccess: () => {
        setPackageCategoryId("");
        refetch();
        reset();
      },
    },
  );

  console.log({ formData });

  const onSubmit = (data) => {
    console.log(data);
    reset();
    // if (childPolicyId) {
    //   cpUpdateMutate({
    //     ...singleChildPolicy,
    //     ...data,
    //   });
    // } else {
    //   cpAddMutate({
    //     ...data,
    //   });
    //}
  };

  const deleteRow = (row) => {
    const newData = [...formData];
    newData.splice(row, 1);
    setFormData(newData);
  };
  const updateHandler = (item) => {
    setGeneralPolicyId(true);
    setValue("percentageDescription", item.defaultMarkup);
  };

  console.log({ formData });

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
              <h4 className="card-title">
                {generalPolicyId ? "Update" : "Add"} General Policy
              </h4>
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
                    <div className="col-xl-12">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-2 col-form-label"
                          htmlFor="percentageDescription"
                        >
                          Default markup percentage details
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <input
                            type="number"
                            step="1"
                            className="form-control"
                            id="percentageDescription"
                            placeholder="Enter Percentage Details"
                            {...register("percentageDescription")}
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
                        <div className="col-lg-6 mt-1">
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
                            // disabled={cpUpdateLoading}
                          >
                            Update
                            {/* {cpUpdateLoading ? "Updating..." : "Update"} */}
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

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">General Policy List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <GeneralPolicyTable
                data={allGeneralPolicies}
                updateHandler={updateHandler}
                deleteRow={deleteRow}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GeneralPolicy;
