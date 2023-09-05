import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import mutationToaster from "../../../../utils/mutationToaster";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError } from "../../SharedLayouts/Toaster";
import SupplierTable from "./SupplierTable";

const Supplier = () => {
  const [supplierId, setSupplierId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSupplier, setSingleSupplier] = useState({});

  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  //getting all supplier data
  const {
    isLoading: allSupplierLoading,
    data: allSupplier = {},
    refetch,
  } = useQuery(
    [
      `/api/Supplier/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting supplier type
  const { data: { data: supplierType = [] } = {} } = useQuery(
    [`/api/SupplierType/DropdownForSupplierTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    },
  );

  const isAggreator = supplierType
    ?.find((supplier) => supplier?.name?.toLowerCase() === "aggregator")
    ?.id?.toString();

  //getting currency
  const { data: { data: currency = [] } = {} } = useQuery(
    [`/api/Currency/DropdownForCurrencies`],

    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    },
  );

  //supplier create validation schema
  let supplierTypeData = supplierType?.map((item = {}) => `${item?.id}`);
  let currencyData = currency?.map((item = {}) => `${item?.id}`);

  // suppliercreate mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(globalAxiosInstance.post("/api/Supplier/Add", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // supplier update mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          globalAxiosInstance.put("/api/Supplier/Update", payload),
        ),
      {
        onSuccess: () => {
          refetch();
          reset();
          setSupplierId("");
        },
      },
    );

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
        .oneOf(supplierTypeData ?? [], "Choose a supplier type")
        .required(),
      currencyId: yup
        .mixed()
        .oneOf(currencyData ?? [], "Choose a currency")
        .required(),
      feesType: yup
        .mixed()
        .when("supplierTypeId", (supplierTypeId, schema) =>
          supplierTypeId[0] === isAggreator
            ? schema
                .required("Fees Type is required")
                .oneOf(feesTypeData ?? [], "Choose a type")
            : schema.notRequired(),
        ),
      feesValue: yup
        .string()
        .when("supplierTypeId", (supplierTypeId, schema) =>
          supplierTypeId[0] === isAggreator
            ? schema
                .required("Fees Value is required")
                .matches(
                  /^(?=.*\d)\d{0,16}(\.\d{1,2})?$/,
                  "Enter number in minimum decimal 2 digit and maximum 16 digit",
                )
            : schema.notRequired(),
        ),
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(supplierSchema),
  });

  const onSubmit = (data) => {
    if (supplierId) {
      data.id = supplierId;
      supplierUpdateMutate(
        watch("supplierTypeId") === isAggreator
          ? {
              ...data,
              supplierTypeId: parseInt(data.supplierTypeId),
              currencyId: parseInt(data.currencyId),
            }
          : {
              ...data,
              supplierTypeId: parseInt(data.supplierTypeId),
              currencyId: parseInt(data.currencyId),
              feesType: "",
              feesValue: 0,
            },
      );
    } else {
      supplierCreateMutate(
        watch("supplierTypeId") === isAggreator
          ? data
          : {
              ...data,
              feesType: "",
              feesValue: 0,
            },
      );
    }
  };
  // supplier update handler
  const supplierUpdateHandler = (data) => {
    clearErrors();
    setSupplierId(data?.id);
    setSingleSupplier(data);
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("isActive", data.isActive);
    setValue("feesType", `${data.feesType}`);
    setValue("feesValue", data.feesValue);
    setValue("supplierTypeId", `${data.supplierTypeId}`);
    setValue("currencyId", `${data.currencyId}`);
    setValue("supplierCode", `${data.supplierCode}`);
    setValue("supplierShortCode", `${data.supplierShortCode}`);
    setValue("supplierColorCode", `${data.supplierColorCode}`);
    setValue("isAutoTicket", data.isAutoTicket);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("isActive", data.isActive);
    setValue("feesType", `${data.feesType}`);
    setValue("feesValue", data.feesValue);
    setValue("supplierTypeId", `${data.supplierTypeId}`);
    setValue("currencyId", `${data.currencyId}`);
    setValue("supplierCode", `${data.supplierCode}`);
    setValue("supplierShortCode", `${data.supplierShortCode}`);
    setValue("supplierColorCode", `${data.supplierColorCode}`);
    setValue("isAutoTicket", data.isAutoTicket);
    setFocus("name");
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Supplier"
        motherMenu="Configuration"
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

                      {watch("supplierTypeId") === isAggreator && (
                        <>
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-feesType"
                            >
                              Fees Type
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <select
                                className="form-select"
                                id="val-feesType"
                                name="val-feesType"
                                defaultValue={""}
                                {...register("feesType")}
                              >
                                {feesType?.map(({ id, name }) => (
                                  <option key={id} value={id}>
                                    {name}
                                  </option>
                                ))}
                              </select>
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.feesType?.message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-feesValue"
                            >
                              Fees Value
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <input
                                type="number"
                                className="form-control"
                                id="val-feesValue"
                                name="val-feesValue"
                                placeholder="Enter Platform Fees value"
                                {...register("feesValue")}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.feesValue?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </>
                      )}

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
                              Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* auto ticket Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isAutoTicket"
                        >
                          Auto Ticket
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isAutoTicket"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register("isAutoTicket")}
                            />
                            <label
                              htmlFor="isAutoTicket"
                              className="form-check-label"
                            >
                              Yes
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isAutoTicket?.message}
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
              <h4 className="card-title">Supplier List</h4>
              <TableSearchBar />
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
