import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";

import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import { tourBackEnd } from "../../tour-api/tourAxiosInstance";
import { toast } from "react-toastify";
import GeneralPolicyTable from "./GeneralPolicyTable";

const GeneralPolicy = () => {
  const [editingDisabled, setEditing] = useState(true);
  const [submittingDisabled, setSubmiting] = useState(true);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [generalPolicyId, setGeneralPolicyId] = useState();

  const [isEditable, setIsEditable] = useState(false);

  const cpSchema = yup
    .object({
      defaultMarkup: yup
        .number()
        .required("percentage details is required")
        .typeError("Must be a number")
        .min(0, " percentage cannot be negative")
        .max(100, " percentage cannot exceed 100%"),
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

    setFocus("defaultMarkup");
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
  const { isLoading: gpUpdateLoading, mutate: gpUpdateMutate } = useMutation(
    (payload) =>
      mutationToaster(
        tourBackEnd.put(
          "http://192.168.168.60:8089/api/v1/generalPolicies",
          payload,
        ),
      ),
    {
      onSuccess: () => {
        refetch();
        reset();
        setPackageCategoryId("");
      },
    },
  );

  const onSubmit = (data) => {
    console.log(data);
    setIsEditable((state) => !state);
    // reset();
    if (generalPolicyId) {
      gpUpdateMutate({ id: generalPolicyId, ...data });
      // } else {
      //   gpAddMutate({
      //     ...data,
      //   });
    }
  };

  const updateHandler = (item) => {
    setEditing(false);
    setSubmiting(false);
    setGeneralPolicyId(item?.id);
    setValue("defaultMarkup", item.defaultMarkup);
  };

  // console.log({ formData });

  return (
    <Fragment>
      <PageTitle
        activeMenu="General Policy"
        motherMenu="Tour Configuration"
        pageContent="General Policy"
      />

      <div className="row">
        {isEditable ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">General Policy</h4>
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
                            Default markup percentage
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-8">
                            <input
                              type="number"
                              step="1"
                              className="form-control"
                              id="defaultMarkup"
                              disabled={editingDisabled}
                              placeholder="Enter Percentage Details"
                              {...register("defaultMarkup")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.defaultMarkup?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submittingDisabled}
                          >
                            submit
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">General Policy List</h4>
              </div>
              <div className="card-body">
                <GeneralPolicyTable
                  data={allGeneralPolicies}
                  updateHandler={(v) => {
                    setIsEditable((state) => !state);
                    updateHandler(v);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default GeneralPolicy;
