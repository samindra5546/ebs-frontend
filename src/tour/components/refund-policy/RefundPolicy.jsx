import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import TableSearchBar from "../../../utils/mutationToaster";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";

import RefundPolicyTable from "./RefundPolicyTable";

const RefundPolicy = () => {
  const [refundPolicyId, setRefundPolicyId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleRefundPolicy, setSingleRefundPolicy] = useState("title");
  const refundPolicies = [
    {
      title: "InBound",
      description: "Sample policy",
      policyType: 2,
      percentage: 45,
      priorDays: 5,
      adjustmentDays: 7,
    },
    {
      title: "InBound",
      description: "Sample policy",
      policyType: 2,
      percentage: 45,
      priorDays: 5,
      adjustmentDays: 7,
    },
  ];
  const [policies, setPolicies] = useState(refundPolicies);
  // const {
  //   isLoading: allRefundPoliciesLoading,
  //   refetch,
  //   data: allRefundPolicies,
  // } = useQuery(
  //   [
  //     `/api/Company/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
  //   ],
  //
  //   {
  //     onSuccess: ({ data = {} }) => {
  //       rollbackPageByRecords(data?.totalRecords);
  //     },
  //   },
  // );

  const titles = [
    {
      id: 1,
      name: "Inbound",
    },
    {
      id: 2,
      name: "Outbound",
    },
  ];
  const policyTypes = [
    {
      id: 1,
      name: "Full Refund",
    },
    {
      id: 2,
      name: "Partial Refund",
    },
    {
      id: 3,
      name: "No Refund",
    },
  ];

  //company create schema
  const refundPolicy_scheme = yup
    .object({
      title: yup.string().trim().required("Policy Title is required."),
      name: yup.string().trim().required("Policy Name is required"),
      description: yup
        .string()
        .trim()
        .required("Policy Description is required"),
      policyType: yup.string().required("Policy Type is required"),
      percentage: yup.number().required("Refund percentage is required"),
      priorDays: yup.number().required(),
      adjustmentDays: yup.number().required(),
    })
    .required();

  // // company create mutation
  // const { mutate: refundPolicyAddMutate, isLoading: refundPolicyLoading } =
  //   useMutation(
  //     (payload) =>
  //       mutationToaster(globalAxiosInstance.post("/api/Company/Add", payload)),
  //     {
  //       onSuccess: () => {
  //         reset();
  //         refetch();
  //       },
  //     },
  //   );
  //
  // // company update mutation
  // const { mutate: refundPolicyUpdateMutate } = useMutation(
  //   (payload) =>
  //     mutationToaster(globalAxiosInstance.put("/api/Company/Update", payload)),
  //   {
  //     onSuccess: () => {
  //       refetch();
  //       reset();
  //       setRefundPolicyId("");
  //       setSingleRefundPolicy("");
  //     },
  //   },
  // );

  // company submit form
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
    resolver: yupResolver(refundPolicy_scheme),
  });

  const onSubmit = (data) => {
    // if (refundPolicyId) {
    //   refundPolicyUpdateMutate({
    //     id: refundPolicyId,
    //     title: data.title,
    //     description: data.description,
    //     policyType: data.policyType,
    //     percentage: data.percentage,
    //     priorDays: data.priorDays,
    //     adjustmentDays: data.adjustmentDays
    //   });
    // } else {
    //   refundPolicyAddMutate({
    //     title: data.title,
    //     description: data.description,
    //     policyType: data.policyType,
    //     percentage: data.percentage,
    //     priorDays: data.priorDays,
    //     adjustmentDays: data.adjustmentDays
    //   });
    // }
    console.log(data);
  };
  // company update handler
  const refundPolicyUpdateHandler = (data) => {
    // setSingleRefundPolicy(data);
    // setRefundPolicyId(data?.id);
    // clearErrors();
    // setValue("title", data.title);
    // setValue("description", `${data.description}`);
    // setValue("policyType", `${data.policyType}`);
    // setValue("percentage", data.percentage);
    // setValue("priorDays", data.priorDays);
    // setValue("adjustmentDays", data.adjustmentDays);
    // setFocus("title");
    // window.scrollTo({
    //   behavior: "smooth",
    //   top: inputFormRef.current?.offsetTop,
    // });
    console.log(data);
  };

  const singleUpdate = (data) => {
    refundPolicyUpdateHandler(data);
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
                {refundPolicyId ? "Update" : "Add"} Refund Policy
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-md-12">
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <label htmlFor="val-refundPolicy-title">
                            Refund Policy Title
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-title"
                            name="val-title"
                            defaultValue={singleRefundPolicy.title}
                            {...register("title")}
                          >
                            <option value={""} hidden>
                              Please select title
                            </option>
                            {titles.map(({ id, name }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-4">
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
                            {...register("percentage")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {`error setting policy name`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-8 ">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-refundPolicy-description"
                          >
                            Refund Policy Description
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <textarea
                            className="form-txtarea form-control"
                            id="val-refundPolicy-description"
                            name="val-refundPolicy-description"
                            rows="3"
                            placeholder="Message"
                            {...register("description")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-policyTypes"
                          >
                            Refund Policy Type
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-policyTypes"
                            name="val-policyTypes"
                            defaultValue={singleRefundPolicy.policyType}
                            {...register("policyType")}
                          >
                            <option value={""} hidden>
                              Please select policy type
                            </option>
                            {policyTypes.map(({ id, name }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {`No type found for policy.`}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-percentage"
                          >
                            Refund Percentage
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            id="val-percentage"
                            name="val-percentage"
                            placeholder="Enter policy percentage"
                            {...register("percentage")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {`error setting percentage`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-priorDays"
                          >
                            Prior Days
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            id="val-priorDays"
                            name="val-priorDays"
                            placeholder="Enter policy percentage"
                            {...register("priorDays")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {`error setting policy prior days`}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-4">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-adjustmentDays"
                          >
                            Max. Adjust. Days
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <input
                            type="number"
                            className="form-control"
                            id="val-adjustmentDays"
                            name="val-adjustmentDays"
                            placeholder="Enter policy adjustment days"
                            {...register("adjustmentDays")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {`error setting policy adjustment days`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!refundPolicyId ? (
                            <button type="submit" className="btn btn-primary">
                              Save
                              {/*{refundPolicyLoading ? `Saving...` : "Save"}*/}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          {refundPolicyId && (
                            <button
                              type="button"
                              // onClick={() => {
                              //   singleUpdate(singleRefundPolicy);
                              // }}
                              className="btn btn-info"
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            // onClick={() => {
                            //   reset();
                            //   setRefundPolicyId("");
                            // }}
                            className="btn btn-danger"
                          >
                            {refundPolicyId ? "Cancel" : "Reset"}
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
        {/*<div className="col-md-12">*/}
        {/*  <div className="card">*/}
        {/*    <div className="card-header d-flex justify-content-between gap-2">*/}
        {/*      <h4 className="card-title">Companies List</h4>*/}
        {/*      <TableSearchBar />*/}
        {/*    </div>*/}
        {/*    <div className="card-body">*/}
        {/*    </div>*/}
        {/*  </div>*/}
        {/*</div>*/}
      </div>
    </Fragment>
  );
};

export default RefundPolicy;
