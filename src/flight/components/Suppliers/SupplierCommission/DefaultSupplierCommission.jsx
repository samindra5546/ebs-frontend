import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import useUrlPagination from "../../../hooks/useUrlPagination";
import PageTitle from "../../SharedLayouts/PageTitle";
import SupplierCommissionTable from "./DefaultSupplierCommissionTable";

const DefaultSupplierCommission = () => {
  const [supplierCommissionId, setSupplierCommissionId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSupplierCommission, setSingleSupplierCommission] = useState({});

  //getting all supplier data
  const {
    isLoading: allSupplierLoading,
    data: allSupplierCommissions = {},
    refetch,
  } = useQuery(
    [
      `/api/DefaultSupplierCommission/GetAll?PageNumber=${page}&PageSize=${size}`,
      page,
      size,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting suppliers
  const { data: { data: suppliers = [] } = {} } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],
    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      },
    },
  );

  //supplier commission create validation schema
  let supplierData = suppliers?.map((item = {}) => `${item?.id}`);

  //.........getting Type data.........//data?.discountType
  const { data: { data: type = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  let typeData = type?.map((item = {}) => `${item?.id}`);

  const supplierSchema = yup
    .object({
      supplierId: yup
        .mixed()
        .oneOf(supplierData ?? [], "Choose a supplier")
        .required(),
      commissionType: yup
        .mixed()
        .oneOf(typeData ?? [], "Choose a type")
        .required(),
      commissionValue: yup
        .string()
        .test("isValue", "Value type is not selected", (value, context) => {
          return !!context.parent.commissionType;
        })
        .test(
          "greaterThanZero",
          "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on commissionType
            if (context.parent.commissionType === "P") {
              return (
                parseInt(value) > 0 &&
                parseInt(value) < 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          },
        )
        .test(
          "2DigitAndMax16Num",
          "Min 1 digit, Max 16 digits, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on commissionType
            if (context.parent.commissionType === "F") {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        ),
    })
    .required();

  // supplier commission create mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.post("/api/DefaultSupplierCommission/Add", payload),
        ),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );
  // supplier commission update mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.put("/api/DefaultSupplierCommission/Update", payload),
        ),
      {
        onSuccess: () => {
          refetch();
          reset();
          setSupplierCommissionId("");
        },
      },
    );

  // supplier commission submit form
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
    resolver: yupResolver(supplierSchema),
  });

  const onSubmit = (data) => {
    if (supplierCommissionId) {
      data.id = supplierCommissionId;
      supplierUpdateMutate(data);
    } else {
      supplierCreateMutate(data);
    }
  };
  // supplier commission update handler
  const supplierUpdateHandler = (data) => {
    setSupplierCommissionId(data?.id);
    setFormValues(data);
    setSingleSupplierCommission(data);
  };

  const setFormValues = (data) => {
    clearErrors();
    setValue("supplierId", data.supplierId);
    setValue("commissionType", `${data.commissionType}`);
    setValue("commissionValue", `${data.commissionValue}`);
    setSingleSupplierCommission(data);

    setFocus("supplierId");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Default Supplier Commission"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierCommissionId ? "Update" : "Add"} Default Supplier
                Commission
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
                    <div className="col-xl-6">
                      {/*Supplier*/}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierId"
                        >
                          Supplier
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-supplierId"
                            name="val-supplierId"
                            defaultValue={
                              singleSupplierCommission.supplierId ?? ""
                            }
                            {...register("supplierId")}
                          >
                            <option value={""} hidden>
                              Select Supplier Name
                            </option>
                            {suppliers?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/*Commission Type*/}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-commissionTypeId"
                        >
                          Commission Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-commissionTypeId"
                            name="val-commissionTypeId"
                            defaultValue={
                              singleSupplierCommission.commissionType ?? ""
                            }
                            {...register("commissionType")}
                          >
                            <option value={""} hidden>
                              Select Commission Type
                            </option>

                            {type?.map(({ name, id }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.commissionType?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Commission Value */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-commissionValue"
                        >
                          Commission Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-commissionValue"
                            name="val-commissionValue"
                            placeholder="Enter commission value"
                            step="0.01"
                            {...register("commissionValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.commissionValue?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* button section  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!supplierCommissionId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={supplierCreateLoading}
                            >
                              {supplierCreateLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={supplierUpdateLoading}
                            >
                              {supplierUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {supplierCommissionId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleSupplierCommission);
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
                              setSupplierCommissionId("");
                            }}
                            className="btn btn-danger"
                          >
                            {supplierCommissionId ? "Cancel" : "Reset"}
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Default Supplier Commission List</h4>
              {/* <div className="d-flex gap-2 justify-content-end">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Search"
                  ref={searchRef}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  onClick={() => searchHandler()}
                >
                  Search
                </button>
              </div> */}
            </div>
            <div className="card-body">
              <SupplierCommissionTable
                allSupplierCommissions={allSupplierCommissions}
                allSupplierLoading={allSupplierLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                supplierUpdateHandler={supplierUpdateHandler}
                refetch={refetch}
                reset={reset}
                setSupplierCommissionId={setSupplierCommissionId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DefaultSupplierCommission;
