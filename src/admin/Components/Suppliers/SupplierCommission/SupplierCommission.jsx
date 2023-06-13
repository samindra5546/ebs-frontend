import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import PageTitle from "../../SharedLayouts/PageTitle";
import SupplierCommissionTable from "./SupplierCommissionTable";

const SupplierCommission = () => {
  const suppliersType = [
    { id: 1, name: "GDS" },
    { id: 2, name: "Direct Connect" },
    { id: 3, name: "NDC" },
    { id: 4, name: "Aggrigation" },
  ];
  const commissionType = [
    { id: 1, name: "Percentage" },
    { id: 2, name: "Fixed" },
  ];
  const [supplierId, setSupplierId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [supplierName, setSupplierName] = useState("");
  const [singleSupplier, setSingleSupplier] = useState({});

  //getting all supplier data
  const {
    isLoading: allSupplierLoading,
    data: allSupplier = {},
    refetch,
  } = useQuery(
    [
      `/api/Supplier/GetAll?SupplierName=${supplierName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
        } else {
          setSupplierName("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //getting supplier type
  const {
    isLoading: supplierTypeLoading,
    data: { data: supplierType = [] } = {},
  } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        if (!res.isSuccess) {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //getting suppliers
  const { isLoading: suppliersLoading, data: { data: suppliers = [] } = {} } =
    useQuery(
      [`/api/Supplier/DropdownForSuppliers`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {
          if (!res.isSuccess) {
            toast.error(res.message);
          }
        },
        onError: (error) => {
          console.log(error);
          toast.error("Unexpected Error");
        },
      }
    );

  //supplier commission create validation schema
  let supplierTypeData = supplierType?.map((item = {}) => `${item?.id}`);
  let supplierData = suppliers?.map((item = {}) => `${item?.id}`);
  let commissionTypeData = commissionType?.map((item = {}) => `${item?.id}`);

  const supplierSchema = yup
    .object({
      supplierTypeId: yup
        .mixed()
        .oneOf(supplierTypeData ?? [], "Choose a type")
        .required(),
      supplierId: yup
        .mixed()
        .oneOf(supplierData ?? [], "Choose a supplier type")
        .required(),
      commissionTypeId: yup
        .mixed()
        .oneOf(commissionTypeData ?? [], "Choose a commission type")
        .required(),
      commissionValue: yup.string().required("Commission value is required"),
    })
    .required();

  // supplier commission create mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Supplier/Add", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            reset();
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );
  // supplier commission update mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Supplier/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setSupplierId("");
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );

  // supplier commission submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(supplierSchema),
  });

  const onSubmit = (data) => {
    if (supplierId) {
      data.id = supplierId;
      supplierUpdateMutate(data);
    } else {
      supplierCreateMutate(data);
    }
  };
  // supplier commission update handler
  const supplierUpdateHandler = (id) => {
    reset();
    setSupplierId(id);
  };
  // getting single supplier commission
  const { isLoading: singleSupplierLoading } = useQuery(
    [`/api/Supplier/Get?SupplierId=${supplierId}`, supplierId],

    {
      enabled: !!supplierId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("supplierName", res.data.supplierName);
          setValue("supplierDescription", res.data.supplierDescription);
          setValue("isActive", res.data.isActive);
          setValue("supplierTypeId", `${res.data.supplierTypeId}`);
          setValue("currencyId", `${res.data.currencyId}`);
          setValue("supplierCode", `${res.data.supplierCode}`);
          setValue("supplierShortCode", `${res.data.supplierShortCode}`);
          setValue("supplierColorCode", `${res.data.supplierColorCode}`);
          setSingleSupplier(res.data);

          setFocus("supplierName");
          window.scrollTo({
            behavior: "smooth",
            top: inputFormRef.current?.offsetTop,
          });
        } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //search handler
  const searchHandler = () => {
    setSupplierName(searchRef.current.value);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Supplier Commission"
        motherMenu="Suppliers"
        pageContent="Supplier Commission"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierId ? "Update" : "Create"} Supplier Commission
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
                      {/*  Supplier Type*/}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierTypeId"
                        >
                          Supplier Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-supplierTypeId"
                            name="val-supplierTypeId"
                            defaultValue={singleSupplier.supplierTypeId ?? ""}
                            {...register("supplierTypeId")}
                          >
                            <option value={""} hidden>
                              Select a type{" "}
                            </option>
                            {suppliersType?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                // selected={singleSupplier.supplierTypeId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierTypeId?.message}
                            </p>
                          )}
                        </div>
                      </div>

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
                            defaultValue={singleSupplier.supplierId ?? ""}
                            {...register("supplierId")}
                          >
                            <option value={""} hidden>
                              Select One{" "}
                            </option>
                            {suppliers?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                // selected={singleSupplier.currencyId === id}
                              >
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
                            defaultValue={singleSupplier.commissionTypeId ?? ""}
                            {...register("commissionTypeId")}
                          >
                            <option value={""} hidden>
                              Select One{" "}
                            </option>
                            {commissionType?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                // selected={singleSupplier.currencyId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.commissionTypeId?.message}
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
                            type="text"
                            className="form-control"
                            id="val-commissionValue"
                            name="val-commissionValue"
                            placeholder="Enter commission value"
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
                          {!supplierId ? (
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
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSupplierId("");
                            }}
                            className="btn btn-danger"
                          >
                            Reset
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
              <div className="d-flex gap-2 justify-content-end">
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
              </div>
            </div>
            <div className="card-body">
              <SupplierCommissionTable
                allSupplier={allSupplier}
                allSupplierLoading={allSupplierLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                supplierUpdateHandler={supplierUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SupplierCommission;
