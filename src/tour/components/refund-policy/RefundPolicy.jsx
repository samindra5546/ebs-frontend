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
import { policyMethods, refundPolicies } from "./refundPolicies";
import { PolicyTypeTable } from "./PolicyTypeTable";

import { RefundPolicyTable } from "./RefundPolicyTable";
import { policyTypes } from "./policyTypes";

export const RefundPolicy = () => {
  const [refundPolicyId, setRefundPolicyId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleRefundPolicy, setSingleRefundPolicy] = useState({});

  const [policies, setPolicies] = useState(refundPolicies);
  const [refundPolicyMethods, setRefundPolicyMethods] = useState(policyMethods);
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
      name: yup.string().trim().required("Policy Name is required"),
      policyMethods: yup
        .array()
        .of(
          yup.object().shape({
            policyType: yup.string().trim().required("Policy Type is required"),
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
    setValue("name", data?.name);
    setValue("policyMethods", data?.policyMethods);
  };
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
    // console.log(data);
    // console.log(data);
    if (!refundPolicyId) {
      console.log(data);
      const updatedPolicyMethods = [
        ...refundPolicyMethods,
        data?.policyMethods,
      ];
      setRefundPolicyMethods(updatedPolicyMethods);
      let size = data?.policyMethods.length;
      const updatedPolicies = [
        ...policies,
        {
          id: policies.length + 1,
          name: data?.name,
          policyMethods: data?.policyMethods,
        },
      ];
      console.log(updatedPolicies);
      setPolicies(updatedPolicies);
    } else {
      const indexToUpdate = policies.findIndex(
        (policy) => refundPolicyId === policy.id,
      );
      console.log(indexToUpdate);
      policies[indexToUpdate] = {
        ...refundPolicies[indexToUpdate],
        ...data,
      };
      setPolicies(policies);
    }
    setRefundPolicyId("");
    reset();
  };

  // company update handler
  const refundPolicyUpdateHandler = (data) => {
    console.log(data?.id);
    setRefundPolicyId(data?.id);
    setSingleRefundPolicy(data);
    setFormValues(data);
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
      /*const indexToDelete = refundPolicies.findIndex(
        (policy) => policy.id === id,
      );
      if (indexToDelete !== -1) {
        refundPolicies.splice(indexToDelete, 1);
      }
      const updatedData = refundPolicies.filter((policy) => policy.id !== id);
      setPolicies(updatedData);*/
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
                      <div>
                        <PolicyTypeTable
                          register={register}
                          errors={errors}
                          control={control}
                          policyTypes={policyTypes}
                          watch={watch}
                          setValue={setValue}
                        />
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
