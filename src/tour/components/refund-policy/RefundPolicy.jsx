import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import * as yup from "yup";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import mutationToaster from "../../../utils/mutationToaster";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { titles } from "./titles";
import { policyTypes } from "./policyTypes";
import { refundPolicies } from "./refundPolicies";

import RefundPolicyTable from "./RefundPolicyTable";

const RefundPolicy = () => {
  const [refundPolicyId, setRefundPolicyId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleRefundPolicy, setSingleRefundPolicy] = useState({});
  const [refundPolicyTitle, setRefundPolicyTitle] = useState(
    "Please Select Refund Policy Title",
  );
  const [refundPolicyType, setRefundPolicyType] = useState(
    "Please Select Refund Policy Type",
  );

  const [policies, setPolicies] = useState(refundPolicies);
  /*const {
    data: allRefundPolicies,
    isLoading: allRefundPoliciesLoading,
    refetch: refetch,
  } = useQuery(
    [
      `/api/RefundPolicy/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );*/

  //company create schema
  const refundPolicy_scheme = yup
    .object({
      title: yup.string().trim().required("Policy Title is required."),
      name: yup.string().trim().required("Policy Name is required"),
      description: yup
        .string()
        .trim()
        .required("Policy Description is required"),
      policyType: yup.string().trim().required("Policy Type is required"),
      percentage: yup
        .number()
        .default(10)
        .min(1, "Min percentage is 1")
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
    })
    .required();

  // // company create mutation
  const { mutate: refundPolicyAddMutate, isLoading: refundPolicyLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          globalAxiosInstance.post("/api/RefundPolicy/Add", payload),
        ),
      {
        onSuccess: () => {
          reset();
          // refetch();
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
        globalAxiosInstance.put("/api/RefundPolicy/Update", payload),
      ),
    {
      onSuccess: () => {
        // refetch();
        reset();
        setRefundPolicyId("");
        setSingleRefundPolicy("");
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
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(refundPolicy_scheme),
    defaultValues: {},
  });

  const onSubmit = (data) => {
    clearErrors();
    // console.log(data);
    if (!data?.id) {
      // console.log(data);
      setRefundPolicyId(refundPolicies.length + 1);
      refundPolicies.push({
        id: refundPolicies.length + 1,
        title: data.title,
        name: data.name,
        description: data.description,
        policyType: data.policyType,
        percentage: data.percentage,
        priorDays: data.priorDays,
        adjustmentDays: data.adjustmentDays,
      });
    } else {
      const indexToUpdate = refundPolicies.findIndex(
        (policy) => data.id === policy.id,
      );
      refundPolicies[indexToUpdate] = {
        ...refundPolicies[indexToUpdate],
        ...data,
      };
    }
    setPolicies(refundPolicies);
    setRefundPolicyId("");
    reset();
  };

  const setValueToAttributes = (data) => {
    clearErrors();
    setValue("id", data?.id);
    setValue("title", data?.title);
    setValue("name", data?.name);
    setValue("description", data?.description);
    setValue("policyType", data.policyType);
    setValue("percentage", data?.percentage);
    setValue("priorDays", data?.priorDays);
    setValue("adjustmentDays", data?.adjustmentDays);
    setFocus("name");
  };
  // company update handler
  const refundPolicyUpdateHandler = (data) => {
    // console.log(data?.id);
    setRefundPolicyId(data?.id);
    setSingleRefundPolicy(data);
    setValueToAttributes(data);
    // window.scrollTo({
    //   behavior: "smooth",
    //   top: inputFormRef.current?.offsetTop,
    // });

    // console.log(data);
  };

  const refundPolicyDeleteHandler = (id) => {
    if (id) {
      // deleteConfirmation().then((result) => {
      //   if (result.isConfirmed) {
      //     setRefundPolicyId(id);
      //     refundPolicyDeleteMutate();
      //   }
      // });
      const indexToDelete = refundPolicies.findIndex(
        (policy) => policy.id === id,
      );
      if (indexToDelete !== -1) {
        refundPolicies.splice(indexToDelete, 1);
      }
      const updatedData = refundPolicies.filter((policy) => policy.id !== id);
      setPolicies(updatedData);
    }
  };

  const singleUpdate = (data) => {
    clearErrors();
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
                          <label htmlFor="val-refundPolicy-title">
                            Refund Policy Title
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-title"
                            name="val-title"
                            defaultValue={refundPolicyTitle}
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
                              {errors.title?.message}
                            </p>
                          )}
                        </div>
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
                        <div className="col-lg-10 ">
                          <label
                            className="col-lg-5 col-form-label"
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
                        <div className="col-lg-5">
                          <label
                            className="col-lg-5 col-form-label"
                            htmlFor="val-policyTypes"
                          >
                            Refund Policy Type
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <select
                            className="form-select"
                            id="val-policyTypes"
                            name="val-policyTypes"
                            defaultValue={refundPolicyType}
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
                              {errors.policyType?.message}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-5">
                          <label
                            className="col-lg-5 col-form-label"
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
                              {errors.percentage?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <div className="col-lg-5">
                          <label
                            className="col-lg-5 col-form-label"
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
                            placeholder="Enter policy prior days"
                            {...register("priorDays")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.priorDays?.message}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-5">
                          <label
                            className="col-lg-5 col-form-label"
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
                              {errors.adjustmentDays?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!refundPolicyId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={refundPolicyLoading}
                            >
                              {refundPolicyLoading ? `Saving...` : "Save"}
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
                          {refundPolicyId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleRefundPolicy);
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
                              setRefundPolicyId("");
                            }}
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
        <div className="col-md-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Companies List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <RefundPolicyTable
                allRefundPolicies={policies}
                allRefundPoliciesLoading={true}
                page={1}
                setPage={page}
                size={10}
                setSize={size}
                refundPolicyUpdateHandler={refundPolicyUpdateHandler}
                refundPolicyDeleteHandler={refundPolicyDeleteHandler}
                reset={reset}
                setRefundPolicyId={refundPolicyId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default RefundPolicy;
