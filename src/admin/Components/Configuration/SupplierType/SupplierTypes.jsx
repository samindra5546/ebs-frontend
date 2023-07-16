import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import SupplierTypeTable from "./SupplierTypesTable";

// supplier type validation schema
const supplierTypeSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required("Supplier Name is required")
      .max(200, "Supplier Name should be less than 200 characters"),
    description: yup
      .string()
      .trim()
      .required("Description is required")
      .max(500, "Description should be less than 500 characters"),
  })
  .required();

const SupplierTypes = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [supplierTypeId, setSupplierTypeId] = useState("");
  const [searchParam, setSearchParam] = useState("");
  const [singleSupplierType, setSingleSupplierType] = useState("");

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(supplierTypeSchema),
  });

  //getting supplierType data
  const {
    refetch,
    isLoading: supplierTypeDataLoading,
    data: { data: supplierTypeData = {} } = {},
  } = useQuery(
    [
      `/api/SupplierType/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );

  // Add Mutation
  const { mutate: addSupplierTypeMutation, isLoading: addSupplierTypeLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/SupplierType/Add", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
        },
        onError: handleOnErrorValidationMessage,
      }
    );

  // Update Mutation
  const {
    mutate: updateSupplierTypeMutation,
    isLoading: updateSupplierTypeLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/SupplierType/Update", payload),
    {
      onSuccess: ({ data }) => {
        notifySuccess(data.message);
        setSingleSupplierType(null);
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage,
    }
  );

  const formSubmitHandler = (data) => {
    if (!supplierTypeId) {
      addSupplierTypeMutation({ ...data });
    } else {
      updateSupplierTypeMutation({
        ...singleSupplierType,
        ...data,
      });
      setSupplierTypeId("");
    }
  };

  //search handler
  const searchHandler = () => {
    setSearchParam(searchRef.current.value);
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setSearchParam("");
    searchRef.current.value = "";
  };

  const selectForUpdateHandler = (data) => {
    clearErrors();
    setSingleSupplierType(data);
    setSupplierTypeId(data?.id);
    setValue("name", data?.name);
    setValue("description", data?.description);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop - 100,
    });
  };

  const singleUpdate = (data) => {
    setValue("name", data?.name);
    setValue("description", data?.description);
    setFocus("name");
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Supplier Type" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!supplierTypeId ? "Update" : "Add"} Supplier Type
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name"
                        >
                          Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* description input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description"
                        >
                          Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-description"
                            name="val-description"
                            rows="3"
                            placeholder="Add description...."
                            {...register("description")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!supplierTypeId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addSupplierTypeLoading}
                            >
                              {addSupplierTypeLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateSupplierTypeLoading}
                            >
                              {updateSupplierTypeLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {supplierTypeId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleSupplierType);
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
                              setSupplierTypeId(null);
                            }}
                            className="btn btn-danger"
                          >
                            {supplierTypeId ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">Supplier Type List</h4>
              <div className="col-lg-4 d-flex gap-2 justify-content-end">
                <div className="input-group transparent-append mb-2">
                  <input
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                    onKeyDown={handleKeyDown}
                  />

                  {!!searchParam && (
                    <div
                      className="input-group-text c-pointer"
                      onClick={() => searchClearHandler()}
                    >
                      <i className="fa fa-xmark" />
                    </div>
                  )}
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => searchHandler()}
                >
                  Search
                </button>
              </div>
            </div>
            <div className="card-body">
              <SupplierTypeTable
                data={supplierTypeData}
                dataLoading={supplierTypeDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={selectForUpdateHandler}
                refetch={refetch}
                reset={reset}
                setSupplierTypeId={setSupplierTypeId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SupplierTypes;
