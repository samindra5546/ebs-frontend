import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import DefaultMarkupTable from "./DefaultMarkupTable";

const DefaultMarkup = () => {
  const [markUpId, setMarkUpId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleMarkUp, setSingleMarkUp] = useState({});

  //getting suppliers
  const { data: { data: suppliers = [] } = {} } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],
    {
      cacheTime: 0,
    },
  );

  //getting all dfault mark up data
  const {
    data: allMarkups = {},
    isLoading: allDefaultMarkUpLoading,
    refetch,
  } = useQuery(
    [
      `/api/DefaultMarkup/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
      page,
      size,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      },
    },
  );

  //.........getting Type data.........//data?.discountType
  const { data: { data: type = [] } = {} } = useQuery([
    "/api/CommonDropdown/DropdownForCalculationTypes",
  ]);

  let typeData = type?.map((item = {}) => `${item?.id}`);

  //deault markup create validation schema
  let suppliersData = suppliers?.map((item = {}) => `${item?.id}`);
  const markup_create_schema = yup
    .object({
      markupType: yup
        .mixed()
        .oneOf(typeData ?? [], "Please select markup type")
        .required(),
      markupValue: yup
        .string()
        .test("isValue", "Value type is not selected", (value, context) => {
          return !!context.parent.markupType;
        })
        .test(
          "greaterThanZero",
          "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.markupType === "P") {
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
            // Check the condition based on type
            if (context.parent.markupType === "F") {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        ),
      discountType: yup
        .mixed()
        .oneOf(typeData ?? [], "Please select discount type")
        .required(),

      discountValue: yup
        .string()
        .test("isValue", "Value type is not selected", (value, context) => {
          return !!context.parent.discountType;
        })
        .test(
          "greaterThanZero",
          "Min 1 digit, Max input value 99, after Decimal point 2 digits.",
          (value, context) => {
            // Check the condition based on type
            if (context.parent.discountType === "P") {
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
            // Check the condition based on type
            if (context.parent.discountType === "F") {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          },
        ),
      supplierId: yup
        .mixed()
        .oneOf(suppliersData ?? [], "Please select a supplier")
        .required(),
    })
    .required();

  // markup create mutation
  const { mutate: defaultMarkUpAddMutate, isLoading: defaultMarkUpAddLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post("/api/DefaultMarkUp/Add", payload)),
      {
        onSuccess: () => {
          setMarkUpId("");
          reset();
          refetch();
          setSingleMarkUp(null);
        },
      },
    );

  // mark up update mutation
  const {
    mutate: defaultMarkUpUpdateMutate,
    isLoading: defaultMarkUpUpdateLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.put("/api/DefaultMarkup/Update", payload)),
    {
      onSuccess: () => {
        refetch();
        reset();
        setMarkUpId("");
      },
    },
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue("supplierId", data?.supplierId);
    setValue("markupType", `${data?.markupType}`);
    setValue("markupValue", `${data?.markupValue}`);
    setValue("discountType", `${data?.discountType}`);
    setValue("discountValue", `${data?.discountValue}`);

    setFocus("supplierId");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  // markup update handler
  const defaultMarkUpUpdateHandler = (data) => {
    setMarkUpId(data?.id);
    setFormValues(data);
    setSingleMarkUp(data);
  };

  // submit mark up form
  const onSubmit = (data) => {
    if (markUpId) {
      defaultMarkUpUpdateMutate({
        id: markUpId,
        supplierId: data.supplierId,
        markupType: data.markupType,
        markupValue: data.markupValue,
        discountType: data.discountType,
        discountValue: data.discountValue,
      });
    } else {
      defaultMarkUpAddMutate(data);
    }
  };

  // markup submit form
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
    resolver: yupResolver(markup_create_schema),
  });

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Default Markup" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {markUpId ? "Update" : "Add"} Default Markup
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-supplierId"
                        >
                          Supplier Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-supplierId"
                            name="val-supplierId"
                            defaultValue={singleMarkUp?.supplierId}
                            {...register("supplierId")}
                          >
                            <option value={""} hidden>
                              Please Select Supplier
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Markup Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-markUpType"
                            name="val-markUpType"
                            defaultValue={""}
                            {...register("markupType")}
                          >
                            <option value={""} hidden>
                              Please Select Markup Type
                            </option>
                            {type?.map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.markupType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Markup Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="number"
                            className="form-control"
                            id="val-markUpValue"
                            name="val-markUpValue"
                            placeholder="Enter markup value"
                            step="any"
                            {...register("markupValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.markupValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          Discount Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-discountType"
                            name="val-discountType"
                            defaultValue={""}
                            {...register("discountType")}
                          >
                            <option value={""} hidden>
                              Please Select Discount Type
                            </option>

                            {type?.map(({ id, name }) => (
                              <option key={id} value={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Discount Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-discountValue"
                            name="val-discountValue"
                            step="any"
                            placeholder="Enter discount value"
                            {...register("discountValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!markUpId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={defaultMarkUpAddLoading}
                            >
                              {defaultMarkUpAddLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={defaultMarkUpUpdateLoading}
                            >
                              {defaultMarkUpUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {markUpId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(singleMarkUp);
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
                              setMarkUpId("");
                            }}
                            className="btn btn-danger"
                          >
                            {markUpId ? "Cancel" : "Reset"}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Default Markup List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <DefaultMarkupTable
                allMarkups={allMarkups}
                allDefaultMarkUpLoading={allDefaultMarkUpLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                defaultMarkUpUpdateHandler={defaultMarkUpUpdateHandler}
                refetch={refetch}
                reset={reset}
                setMarkUpId={setMarkUpId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DefaultMarkup;
