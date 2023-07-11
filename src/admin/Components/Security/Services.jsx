import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { AiOutlineCloseCircle } from "react-icons/ai";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import PageTitle from "../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import ServiceTable from "./ServiceTable";

const Services = () => {
  const [serviceId, setServiceId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [serviceName, setServiceName] = useState("");
  const [singleService, setSingleService] = useState({});
  const [allModules, setAllModules] = useState([]);
  const [allServices, setAllServices] = useState([]);

  //getting services data
  const { isLoading: allServicesLoading, refetch } = useQuery(
    [
      `/api/Service/GetAll?Name=${serviceName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllServices(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //getting modules
  const { isLoading: allModulesLoading, data: { data: modules = [] } = {} } =
    useQuery(
      [`/api/Module/DropdownForModules`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {
          setAllModules(res);
        },
        onError: (error) => {
          toast.error(error.response.data.message);
        },
      }
    );

  //service create validation schema
  let moduleData = modules?.map((item = {}) => `${item?.id}`);

  const service_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Service name is required")
        .max(200, "Service name should be less than 200 characters"),
      moduleId: yup
        .mixed()
        .oneOf(moduleData ?? [], "Choose a module")
        .required(),
    })
    .required();

  // service create mutation
  const { mutate: serviceAddMutate, isLoading: serviceLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Service/Add", payload),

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
  // service update mutation
  const { mutate: serviceUpdateMutate, isLoading: serviceUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Service/Update", payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setServiceId("");
          setSingleService(null);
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
    resolver: yupResolver(service_schema),
  });

  const onSubmit = (data) => {
    if (singleService?.id) {
      serviceUpdateMutate({
        ...singleService,
        ...data,
      });
    } else {
      serviceAddMutate({
        moduleId: parseInt(data.moduleId),
        name: data.name,
      });
    }
  };
  // service update handler
  const serviceUpdateHandler = (data) => {
    setServiceId(data?.id);
    setSingleService(data);
    clearErrors();
    setValue("name", data.name);
    setValue("moduleId", `${data.moduleId}`);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data.name);
    setValue("moduleId", `${data.moduleId}`);
    setFocus("name");
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setServiceName(searchRef.current.value);
  };

  const clearSearch = () => {
    setPage(1);
    setServiceName("");
    searchRef.current.value = "";
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Service"
        motherMenu="Security"
        pageContent="Service"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {serviceId ? "Update" : "Add"} Service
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
                          htmlFor="val-servicename"
                        >
                          Service Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-servicename"
                            name="val-servicename"
                            placeholder="Enter service name"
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
                          htmlFor="val-modulename"
                        >
                          Module Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            defaultValue={singleService?.moduleId}
                            {...register("moduleId")}
                          >
                            <option value={""} hidden>
                              Please select module
                            </option>
                            {allModules?.data?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.moduleId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!serviceId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={serviceLoading}
                            >
                              {serviceLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={serviceUpdateLoading}
                            >
                              {serviceUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {serviceId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                singleUpdate(singleService);
                              }}
                            >
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setServiceId("");
                            }}
                            className="btn btn-danger"
                          >
                            {serviceId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Services List</h4>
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
                  {Boolean(serviceName) && (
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
              <ServiceTable
                allServices={allServices}
                allServicesLoading={allServicesLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                serviceUpdateHandler={serviceUpdateHandler}
                refetch={refetch}
                reset={reset}
                setServiceId={setServiceId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Services;
