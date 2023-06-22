import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import PageTitle from "../../SharedLayouts/PageTitle";
import SupplierTypeTable from "./SupplierTypesTable";

// supplier type validation schema
const supplierTypeSchema = yup
  .object({
    name: yup.string().required("Name is required"),
  })
  .required();

const SupplierTypes = () => {
  const searchRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [supplierTypeName, setSupplierTypeName] = useState("");
  const [supplierTypeUpdateId, setSupplierTypeUpdateId] = useState("");

  //getting supplierType data
  const {
    refetch,
    isLoading: supplierTypeDataLoading,
    data: { data: supplierTypeData = {} } = {},
  } = useQuery(
    [
      `/api/SupplierType/GetAll?Name=${supplierTypeName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        toast.error(response?.data?.message);
      },
    }
  );

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(supplierTypeSchema),
  });

  const onSubmit = (data) => {
    console.log("data", data);
  };
  //search handler
  const searchHandler = () => {
    setSupplierTypeName(searchRef.current.value);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Supplier Type" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierTypeUpdateId ? "Update" : "Add"} Supplier Type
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description"
                        >
                          Description
                          {/* <span className="text-danger">&nbsp;*</span> */}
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
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!supplierTypeUpdateId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              // disabled={branchLoading}
                            >
                              {/* {branchLoading ? `Saving...` : "Save"} */}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              // disabled={branchUpdateLoading}
                            >
                              {/* {branchUpdateLoading ? "Updating..." : "Update"} */}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSupplierTypeUpdateId("");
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
              <h4 className="card-title col-lg-8">Supplier Type List</h4>
              <div className="col-lg-4 d-flex gap-2 justify-content-end">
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
              <SupplierTypeTable
                data={supplierTypeData}
                dataLoading={supplierTypeDataLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                // branchUpdateHandler={branchUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SupplierTypes;
