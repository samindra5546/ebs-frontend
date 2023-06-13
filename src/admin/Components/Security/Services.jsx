import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../SharedLayouts/PageTitle";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import { toast } from "react-toastify";
import ServiceTable from "./ServiceTable";

const Services = () => {
  const [moduleId, setModuleId] = useState("");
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
      `/api/Service/GetAll?ServiceName=${serviceName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllServices(res);
        } else {
          setServiceName("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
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
          if (res.isSuccess) {
            setAllModules(res);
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

  //service create validation schema
  let moduleData = modules?.map((item = {}) => `${item?.id}`);

  const service_schema = yup
    .object({
      serviceName: yup.string().required("Service name is required"),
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
  // service update mutation
  const { mutate: serviceUpdateMutate, isLoading: serviceUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Service/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setServiceId("");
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

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(service_schema),
  });

  const onSubmit = (data) => {
    if (serviceId) {
      serviceUpdateMutate({
        id: serviceId,
        moduleId: parseInt(data.moduleId),
        serviceName: data.serviceName,
      });
    } else {
      serviceAddMutate({
        moduleId: parseInt(data.moduleId),
        serviceName: data.serviceName,
      });
    }
  };
  // service update handler
  const serviceUpdateHandler = (id) => {
    reset();
    setServiceId(id);
  };
  // getting single service
  const { isLoading: singleServiceLoading } = useQuery(
    [`/api/Service/Get?ServiceId=${serviceId}`, serviceId],

    {
      enabled: !!serviceId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("serviceName", res.data.serviceName);
          setValue("moduleId", `${res.data.moduleId}`);
          setSingleService(res.data);

          setFocus("serviceName");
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
    setServiceName(searchRef.current.value);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Service"
        motherMenu="Security"
        pageContent="Service"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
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
                            {...register("serviceName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.serviceName?.message}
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
                            defaultValue={""}
                            {...register("moduleId")}
                          >
                            <option value={""} hidden>
                              Please select module
                            </option>
                            {allModules?.data?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleService.moduleId === id}
                              >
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
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setServiceId("");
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
              <h4 className="card-title">Services List</h4>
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
              <ServiceTable
                allServices={allServices}
                allServicesLoading={allServicesLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                serviceUpdateHandler={serviceUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Services;
