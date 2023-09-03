import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import SupplierCommissionTable from "./DefaultSupplierCommissionTable";

const DefaultSupplierCommission = () => {
  const suppliersType = [
    { id: 1, name: "GDS" },
    { id: 2, name: "Direct Connect" },
    { id: 3, name: "NDC" },
    { id: 4, name: "Aggrigation" },
  ];
  const [supplierCommissionId, setSupplierCommissionId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const { page, size, setPage, setSize } = useUrlPagination();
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
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message);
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
        .test("greater then 0", "Enter number greater then 0", (value) => {
          return value > 0;
        })
        .matches(
          /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/,
          "Enter number in minimum decimal 2 digit and maximum 16 digit",
        ),
    })
    .required();

  // supplier commission create mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.post("/api/DefaultSupplierCommission/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          reset();
          refetch();
        },
        onError: handleOnErrorValidationMessage,
      },
    );
  // supplier commission update mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.put(
          "/api/DefaultSupplierCommission/Update",
          payload,
        ),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setSupplierCommissionId("");
        },
        onError: handleOnErrorValidationMessage,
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
        motherMenu="Suppliers"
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
              <h4 className="card-title">Supllier List</h4>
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
