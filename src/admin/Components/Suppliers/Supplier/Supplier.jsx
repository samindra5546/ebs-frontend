import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import PageTitle from "../../SharedLayouts/PageTitle";
import SupplierTable from "./SupplierTable";

const Supplier = () => {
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
      `/api/Supplier/GetAll?Name=${supplierName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {},
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  //getting supplier type
  const {
    isLoading: supplierTypeLoading,
    data: { data: supplierType = [] } = {},
  } = useQuery(
    [`/api/SupplierType/DropdownForSupplierTypes`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {},
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );
  //getting currency
  const { isLoading: currencyLoading, data: { data: currency = [] } = {} } =
    useQuery(
      [`/api/Currency/DropdownForCurrencies`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {},
        onError: (error) => {
          toast.error(error.response.data.message);
        },
      }
    );

  //supplier create validation schema
  let supplierTypeData = supplierType?.map((item = {}) => `${item?.id}`);
  let currencyData = currency?.map((item = {}) => `${item?.id}`);

  const supplierSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Supplier name is required")
        .max(200, "Supplier name should be less than 200 characters"),
      description: yup
        .string()
        .trim()
        .required("Description is required")
        .max(500, "Description should be less than 500 characters"),
      supplierCode: yup
        .string()
        .trim()
        .required("Supplier code is required")
        .max(50, "Supplier code should be less than 50 characters"),
      supplierShortCode: yup
        .string()
        .trim()
        .required("Supplier short code is required")
        .max(50, "Supplier short code should be less than 50 characters"),
      supplierColorCode: yup
        .string()
        .trim()
        .required("Supplier Color is required")
        .max(50, "Supplier Color should be less than 50 characters"),
      supplierTypeId: yup
        .mixed()
        .oneOf(supplierTypeData ?? [], "Choose a type")
        .required(),
      currencyId: yup
        .mixed()
        .oneOf(currencyData ?? [], "Choose a currency")
        .required(),
    })
    .required();

  // suppliercreate mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/Supplier/Add", payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          reset();
          refetch();
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );
  // supplier update mutation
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
          notifyError(errors.response?.data?.message);
        },
      }
    );

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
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
  // service update handler
  const supplierUpdateHandler = (data) => {
    clearErrors();
    setSupplierId(data?.id);
    setSingleSupplier(data);
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("isActive", data.isActive);
    setValue("supplierTypeId", `${data.supplierTypeId}`);
    setValue("currencyId", `${data.currencyId}`);
    setValue("supplierCode", `${data.supplierCode}`);
    setValue("supplierShortCode", `${data.supplierShortCode}`);
    setValue("supplierColorCode", `${data.supplierColorCode}`);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("isActive", data.isActive);
    setValue("supplierTypeId", `${data.supplierTypeId}`);
    setValue("currencyId", `${data.currencyId}`);
    setValue("supplierCode", `${data.supplierCode}`);
    setValue("supplierShortCode", `${data.supplierShortCode}`);
    setValue("supplierColorCode", `${data.supplierColorCode}`);
    setFocus("name");
  };

  //search handler
  const searchHandler = () => {
    setSupplierName(searchRef.current.value);
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Supplier"
        motherMenu="Suppliers"
        pageContent="Supplier"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierId ? "Update" : "Create"} Supplier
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Supplier Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter supplier name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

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
                            {supplierType?.map(({ name, id }) => (
                              <option value={id} key={id}>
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

                      {/*Currency*/}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierTypeId"
                        >
                          Currency
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-currencyId"
                            name="val-currencyId"
                            defaultValue={singleSupplier.currencyId ?? ""}
                            {...register("currencyId")}
                          >
                            <option value={""} hidden>
                              Select One{" "}
                            </option>
                            {currency?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.currencyId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Supplier Description */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description"
                        >
                          Supplier Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-description"
                            name="val-description"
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
                    </div>
                    <div className="col-xl-6">
                      {/* supplier Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierCode"
                        >
                          Supplier Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-supplierCode"
                            name="val-supplierCode"
                            placeholder="Enter Supplier Code"
                            {...register("supplierCode")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* supplier Short code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierShortCode"
                        >
                          Supplier Short Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-supplierShortCode"
                            name="val-supplierShortCode"
                            placeholder="Enter Short Code"
                            {...register("supplierShortCode")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierShortCode?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* supplier color code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierColorCode"
                        >
                          Supplier Color Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-2">
                          <input
                            type="color"
                            className="form-control"
                            id="val-supplierColorCode"
                            name="val-supplierColorCode"
                            {...register("supplierColorCode")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierColorCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* supplier Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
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
                              Is Active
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
                    <div className="col-xl-6">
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
                          {supplierId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleSupplier);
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
                              setSupplierId("");
                            }}
                            className="btn btn-danger"
                          >
                            {supplierId ? "Cancel" : "Reset"}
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
              <SupplierTable
                allSupplier={allSupplier}
                allSupplierLoading={allSupplierLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                supplierUpdateHandler={supplierUpdateHandler}
                refetch={refetch}
                reset={reset}
                setSupplierId={setSupplierId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Supplier;
