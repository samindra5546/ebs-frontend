import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import PageTitle from "../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import ModuleTable from "./ModuleTable";
import { AiOutlineCloseCircle } from "react-icons/ai";

const Modules = () => {
  const [moduleId, setModuleId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  //getting modules data
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [moduleName, setModuleName] = useState("");
  const [allModules, setAllModules] = useState([]);
  const [singleModule, setSingleModule] = useState("");

  const { isLoading: allModulesLoading, refetch } = useQuery(
    [
      `/api/Module/GetAll?Name=${moduleName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllModules(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //Module create schema
  const module_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Module name is required")
        .max(200, "Module name should be less than 200 characters"),
    })
    .required();

  // Module create mutation
  const { mutate: moduleAddMutate, isLoading: moduleLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Module/Add", payload),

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
  // Module update mutation
  const { mutate: moduleUpdateMutate, isLoading: moduleUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Module/Update", payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setModuleId("");
          setSingleModule(null);
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );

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
    resolver: yupResolver(module_schema),
  });

  const onSubmit = (data) => {
    if (moduleId) {
      moduleUpdateMutate({
        ...singleModule,
        ...data,
      });
      setModuleId(null);
    } else {
      moduleAddMutate(data);
    }
  };
  // Module update handler
  const moduleUpdateHandler = (data) => {
    clearErrors();
    setSingleModule(data);
    setModuleId(data?.id);
    setValue("name", data?.name);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data?.name);
    setFocus("name");
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setModuleName(searchRef.current.value);
  };

  const clearSearch = () => {
    setPage(1);
    setModuleName("");
    searchRef.current.value = "";
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Module"
        motherMenu="Security"
        pageContent="Module"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {moduleId ? "Update" : "Add"} Module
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
                          htmlFor="val-modulename"
                        >
                          Module Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-modulename"
                            name="val-modulename"
                            placeholder="Enter module name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!moduleId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={moduleLoading}
                            >
                              {moduleLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={moduleUpdateLoading}
                            >
                              {moduleUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {moduleId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleModule);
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
                              setModuleId("");
                              setSingleModule(null);
                            }}
                            className="btn btn-danger"
                          >
                            {moduleId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Modules List</h4>
              <div className="d-flex gap-2 justify-content-end">
                <div className="search-input">
                  <input
                    type="text"
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                  />
                  {Boolean(moduleName) && (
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
              </div>
            </div>
            <div className="card-body">
              <ModuleTable
                allModules={allModules}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                moduleUpdateHandler={moduleUpdateHandler}
                allModulesLoading={allModulesLoading}
                refetch={refetch}
                reset={reset}
                setModuleId={setModuleId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Modules;
