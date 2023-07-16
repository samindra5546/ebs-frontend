import React, { Fragment, useRef, useState } from "react";
import ChargeManagementTable from "./ChargeManagementTable";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import PageTitle from "../SharedLayouts/PageTitle";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const ChargeManagement = () => {
  const [markUpId, setMarkUpId] = useState("");
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [singleMarkUp, setSingleMarkUp] = useState({});

  //getting suppliers
  const { data: { data: suppliers = [] } = {} } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],
    {
      cacheTime: 0,
    }
  );

  //getting all dfault mark up data
  const {
    data: allMarkups = {},
    isLoading: allDefaultMarkUpLoading,
    refetch,
  } = useQuery(
    [
      `/api/DefaultMarkup/GetAll?PageNumber=${page}&PageSize=${size}`,
      page,
      size,
    ],
    {
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      },
    }
  );

  //deault markup create validation schema
  let suppliersData = suppliers?.map((item = {}) => `${item?.id}`);
  const markup_create_schema = yup
    .object({
      markupType: yup.string().required("Markup Type is required"),
      markupValue: yup.string().required("Mark Up value is required"),
      discountType: yup.string().required("Discount Type is required"),
      discountValue: yup.string().required("Discount value is required"),
      supplierId: yup
        .mixed()
        .oneOf(suppliersData ?? [], "Please select a supplier")
        .required(),
    })
    .required();

  // markup create mutation
  const { mutate: defaultMarkUpAddMutate, isLoading: defaultMarkUpAddLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/DefaultMarkUp/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          setMarkUpId("");
          reset();
          refetch();
          setSingleMarkUp(null);
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );

  // mark up update mutation
  const {
    mutate: defaultMarkUpUpdateMutate,
    isLoading: defaultMarkUpUpdateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/DefaultMarkup/Update", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
        setMarkUpId("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );

  const setFormValues = (data) => {
    clearErrors();
    setValue("supplierId", data?.supplierId);
    setValue("markupType", data?.markupType);
    setValue("markupValue", `${data?.markupValue}`);
    setValue("discountType", data?.discountType);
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
    resolver: yupResolver(markup_create_schema),
  });

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Charge Management"
        motherMenu="Common"
        pageContent="Charge Management"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {markUpId ? "Update" : "Add"} Charge Management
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
                          htmlFor="val-markUpType"
                        >
                          Platform Fees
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
                              Please Select Platform Fees Type
                            </option>

                            <option value={1}>Fixed</option>
                            <option value={2}>Percentage</option>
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
                          Platform Fees Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="text"
                            className="form-control"
                            id="val-markUpValue"
                            name="val-markUpValue"
                            placeholder="Enter Platform Fees value"
                            {...register("markupValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.markupValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          Cancelled Fees Type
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
                              Please Select Cancelled Fees Type
                            </option>

                            <option value={1}>Fixed</option>
                            <option value={2}>Percentage</option>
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
                          Cancelled Fees Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-discountValue"
                            name="val-discountValue"
                            placeholder="Enter Cancelled Fees value"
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          Re-issue Fees Type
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
                              Please Select Re-issue Fees Type
                            </option>

                            <option value={1}>Fixed</option>
                            <option value={2}>Percentage</option>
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
                          Re-issue Fees Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-discountValue"
                            name="val-discountValue"
                            placeholder="Enter Re-issue Fees value"
                            {...register("discountValue")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountValue?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          AIT Fees Type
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
                              Please Select AIT Fees Type
                            </option>

                            <option value={1}>Fixed</option>
                            <option value={2}>Percentage</option>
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
                          AIT Fees Value
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-discountValue"
                            name="val-discountValue"
                            placeholder="Enter AIT Fees value"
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
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Charge Management List</h4>
              {/* <div className="col-lg-4 d-flex gap-2 justify-content-end">
                <div className="search-input">
                  <input
                    type="text"
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                  />
                  {Boolean(markUpName) && (
                    <AiOutlineCloseCircle
                      className="search-close"
                      onClick={() => clearSearch()}
                    />
                  )}
                </div>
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
              <ChargeManagementTable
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

export default ChargeManagement;
