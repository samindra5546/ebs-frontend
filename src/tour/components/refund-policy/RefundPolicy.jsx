import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { PolicyTypeTable } from "./PolicyTypeTable";

import { RefundPolicyTable } from "./RefundPolicyTable";

export const RefundPolicy = () => {
  const [refundPolicy, setRefundPolicy] = useState({});
  const inputFormRef = useRef(null);
  const [showTable, setShowTable] = useState(true);
  const initialFormData = {
    name: "",
    description: "",
    policyMethods: [
      {
        policyDetailsId: 0,
        policyTypeId: 0,
        percentage: 0,
        priorDays: 0,
        adjustmentDays: 0,
      },
    ],
  };

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const {
    data: allRefundPolicies,
    isLoading: allRefundPoliciesLoading,
    refetch: refetch,
  } = useQuery(
    [
      `http://localhost:8089/api/v1/refundPolicies?page=${page}&size=${size}&search=${searchParam}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //refund policy create schema
  const refundPolicy_scheme = yup
    .object({
      name: yup.string().trim().required("Policy Name is required"),
      description: yup.string().trim(),
      policyMethods: yup
        .array()
        .of(
          yup.object().shape({
            policyDetailsId: yup.number(),
            policyTypeId: yup
              .number()
              .min(1, "Please select a policy type.")
              .max(3)
              .typeError("Please select a policy Type")
              .required("Policy Type is required")
              .nullable(),
            percentage: yup
              .number()
              .default(10)
              .min(0, "percentage must be greater than or equal to 0")
              .max(100, "Max Percentage is 100")
              .typeError("Please enter a numeric value.")
              .required("Required")
              .nullable(),
            priorDays: yup
              .number()
              .default(7)
              .min(1, "Minimum number of days for prior notice should be at least 1")
              .max(365, "Max Value 365")
              .typeError("Please enter a numeric value.")
              .required("Required")
              .nullable(),
            adjustmentDays: yup
              .number()
              .default(7)
              .min(1, "Minimum number of adjustment days should be at least 1")
              .max(365, "Max Value 365")
              .typeError("Please enter a numeric value.")
              .required("Required")
              .nullable(),
          }),
        )
        .required("One or more Policy Type is required"),
    })
    .required();

  const setFormValues = (data) => {
    setFocus("name");
    setValue("id", data?.id);
    setValue("name", data?.name);
    setValue("description", data?.description);
    setValue("policyMethods", data?.policyMethods);
  };
  // // refund policy create mutation
  const { mutate: refundPolicyCreate, isLoading: refundPolicyCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          globalAxiosInstance.post(
            "http://localhost:8089/api/v1/refundPolicies",
            payload,
          ),
        ),
      {
        onSuccess: () => {
          setRefundPolicy({});
          setFormValues(initialFormData);
          setShowTable(true);
          reset();
          refetch();
        },
      },
    );

  // refund policy update mutation
  const {
    mutate: refundPolicyUpdateMutate,
    isLoading: refundPolicyUpdateLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.put(
          "http://localhost:8089/api/v1/refundPolicies",
          payload,
        ),
      ),
    {
      onSuccess: () => {
        setShowTable(true);
        setRefundPolicy({});
        setFormValues(initialFormData);
        reset(initialFormData);
        refetch();
      },
    },
  );

  // refund policy submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(refundPolicy_scheme),
    defaultValues: initialFormData,
  });

  const onSubmit = (data) => {
    clearErrors();
    if (!data?.id) {
      if (data.policyMethods.length > 0) {
        refundPolicyCreate(data);
      }
    } else {
      refundPolicyUpdateMutate(data);
    }
  };

  const showTableHandler = () => {
    setShowTable(false);
  };

  // refund policy update handler
  const refundPolicyUpdateHandler = (data) => {
    setRefundPolicy(data);
    setFormValues(data);

    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Refund Policy"
        motherMenu="Tour Configuration"
        pageContent="Refund Policy"
      />
      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{
            backgroundColor: "#362465",
            color: "#ffffff",
            marginRight: "5px",
          }}
          className="btn mb-4"
          onClick={() => {
            setShowTable(!showTable);
            setFormValues(initialFormData);
          }}
        >
          {showTable ? "Add Refund Policy" : "Refund Policy List"}
        </button>
      </div>
      <div className="row">
        {showTable ? (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Refund Policies List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <RefundPolicyTable
                  allRefundPolicies={allRefundPolicies}
                  refundPoliciesLoading={allRefundPoliciesLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refundPolicyUpdateHandler={refundPolicyUpdateHandler}
                  reset={reset}
                  refetch={refetch}
                  showTableHandler={showTableHandler}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {refundPolicy.id ? "Update" : "Add"} Refund Policy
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
                      <div className="col-xl-8">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-policy-name"
                          >
                            Refund Policy Name
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="text"
                              className="form-control"
                              id="val-policy-name"
                              name="val-policy-name"
                              placeholder="Enter policy name"
                              {...register("name")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.name?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-description"
                          >
                            Description
                          </label>
                          <div className="col-lg-6">
                            <textarea
                              className="form-txtarea form-control"
                              id="val-description"
                              name="val-description"
                              rows="6"
                              placeholder="Add description...."
                              {...register("description")}
                            ></textarea>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.description?.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div>
                          <PolicyTypeTable
                            control={control}
                            errors={errors}
                          />
                        </div>
                        <div className="form-group mb-3 row gap-2">
                          <div className="col-lg-8 ms-auto d-flex gap-1">
                            {!refundPolicy.id ? (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={refundPolicyCreateLoading}
                              >
                                {refundPolicyCreateLoading
                                  ? `Saving...`
                                  : "Save"}
                              </button>
                            ) : (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={refundPolicyUpdateLoading}
                              >
                                {refundPolicyUpdateLoading
                                  ? "Updating"
                                  : "Update"}
                              </button>
                            )}
                            {refundPolicy.id && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues(refundPolicy);
                                }}
                                className="btn btn-info"
                              >
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setShowTable(true);
                                setRefundPolicy({});
                                setFormValues(initialFormData);
                                reset();
                              }}
                              className="btn btn-danger"
                            >
                              {refundPolicy ? "Cancel" : "Reset"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};
