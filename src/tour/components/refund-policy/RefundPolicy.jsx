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
import { policyMethods, refundPolicies } from "./refundPolicies";
import { PolicyTypeTable } from "./PolicyTypeTable";

import { RefundPolicyTable } from "./RefundPolicyTable";

export const RefundPolicy = () => {
  const [refundPolicy, setRefundPolicy] = useState({});
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleRefundPolicy, setSingleRefundPolicy] = useState({});

  const [policies, setPolicies] = useState(refundPolicies);
  const [refundPolicyMethods, setRefundPolicyMethods] = useState(policyMethods);
  const {
    data: allRefundPolicies,
    isLoading: allRefundPoliciesLoading,
    refetch: refetch,
  } = useQuery(
    [`http://localhost:8081/api/v1/refundPolicies?page=${page}&size=${size}`],

    {
      onSuccess: ({ data = {} }) => {
        console.log(data);
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );
  console.log(allRefundPolicies);

  const { data: policyTypes } = useQuery([
    "http://localhost:8081/api/v1/refundPolicies/policyTypes",
  ]);

  //company create schema
  const refundPolicy_scheme = yup
    .object({
      name: yup.string().trim().required("Policy Name is required"),
      description: yup.string().trim(),
      policyMethods: yup
        .array()
        .of(
          yup.object().shape({
            policyDetailsId: yup.number(),
            policyTypeId: yup.number().required("Policy Type is required"),
            percentage: yup
              .number()
              .default(10)
              .min(0)
              .max(100, "Max Percentage is 100")
              .typeError("Please enter a numeric value.")
              .required("Required")
              .nullable(),
            priorDays: yup
              .number()
              .default(7)
              .min(1, "Minimum 1")
              .max(365, "Max Value 365")
              .typeError("Please enter a numeric value.")
              .required("Required")
              .nullable(),
            adjustmentDays: yup
              .number()
              .default(7)
              .min(1, "Minimum 1")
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
  // // company create mutation
  const { mutate: refundPolicyCreate, isLoading: refundPolicyCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          globalAxiosInstance.post(
            "http://localhost:8081/api/v1/refundPolicies",
            payload,
          ),
        ),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // company update mutation
  const {
    mutate: refundPolicyUpdateMutate,
    isLoading: refundPolicyUpdateLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(
        globalAxiosInstance.put(
          "http://localhost:8081/api/v1/refundPolicies",
          payload,
        ),
      ),
    {
      onSuccess: () => {
        refetch();
        reset();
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
    watch,
    control,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(refundPolicy_scheme),
    defaultValues: {
      policyMethods: [],
    },
  });

  const onSubmit = (data) => {
    clearErrors();
    console.log(data);
    // console.log(data);
    // console.log(data);
    if (!data?.id) {
      if (data.policyMethods.length > 0) {
        refundPolicyCreate(data);
      }
    } else {
      console.log(data);
      refundPolicyUpdateMutate(data);
    }
  };

  // company update handler
  const refundPolicyUpdateHandler = (data) => {
    console.log(data?.id);
    setRefundPolicy(data);
    setFormValues(data);

    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });

    // console.log(data);
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Refund Policy"
        motherMenu="Tour Configuration"
        pageContent="Refund Policy"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {refundPolicy ? "Update" : "Add"} Refund Policy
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
                    <div className="col-md-12">
                      <div className="form-group mb-3 row">
                        <div className="col-lg-5">
                          <label htmlFor="val-policy-name">
                            Refund Policy Name
                            <span className="text-danger ps-1">*</span>
                          </label>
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
                        <div className="col-lg-6">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-description"
                          >
                            Description
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <textarea
                            className="form-txtarea form-control"
                            id="val-description"
                            name="val-description"
                            rows="6"
                            placeholder="Enter description"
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
                          register={register}
                          errors={errors}
                          control={control}
                          policyTypes={policyTypes}
                          watch={watch}
                          setValue={setValue}
                          reset={reset}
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
                              {refundPolicyCreateLoading ? `Saving...` : "Save"}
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
                              reset();
                              setRefundPolicy({});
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
        <div className="col-md-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Refund Policies List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <RefundPolicyTable
                allRefundPolicies={allRefundPolicies}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refundPolicyUpdateHandler={refundPolicyUpdateHandler}
                reset={reset}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};
