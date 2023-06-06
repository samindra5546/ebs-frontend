import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import PageTitle from "../../SharedLayouts/PageTitle";
import RoleWiseMenuTable from "./RoleWiseMenuTable";

const RoleWiseMenu = () => {
  const [roleId, setRoleId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [url, setUrl] = useState("");
  const searchRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [serviceName, setServiceName] = useState("");
  const [singleService, setSingleService] = useState({});
  const [allModules, setAllModules] = useState([]);
  // const [allMenu, setallMenu] = useState([]);
  // console.log(allMenu);

  //getting services data
  const {
    isLoading: allMenuLoading = false,
    refetch,
    data: allMenu = {},
  } = useQuery(
    [
      `/api/RoleWiseMenu/roleWiseMenu?${url}&PageNumber=${page}&PageSize=${size}`,
      url,
      page,
      size,
    ],

    {
      enabled: !!url,
      cacheTime: 0,
      onSuccess: (res) => {
        if (!res.isSuccess) {
          //   setallMenu(res);
          // } else {
          //   setallMenu(res);
          // toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //getting Roles
  const { isLoading: allRoleLoading, data: { data: roles = [] } = {} } =
    useQuery(
      [`/api/Role/DropdownForRoles`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {
          if (res.isSuccess) {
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

  //getting Services
  const { isLoading: allServiceLoading, data: { data: services = [] } = {} } =
    useQuery(
      [`/api/Service/ServiceDrodownByModuleId?ModuleId=${moduleId}`, moduleId],

      {
        cacheTime: 0,
        enabled: !!moduleId,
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
  let roleData = roles?.map((item = {}) => `${item?.id}`);
  let moduleData = modules?.map((item = {}) => `${item?.id}`);
  let serviceData = services?.map((item = {}) => `${item?.id}`);

  const role_wise_menu_schema = yup
    .object({
      roleId: yup
        .mixed()
        .oneOf(roleData ?? [], "Choose a role")
        .required(),
      moduleId: yup
        .mixed()
        .oneOf(moduleData ?? [], "Choose a module")
        .required(),
      serviceId: yup
        .mixed()
        .oneOf(serviceData ?? [], "Choose a service")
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

  // role submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(role_wise_menu_schema),
  });

  const onSubmit = (data) => {
    console.log(data);
    setUrl(`RoleId=${data.roleId}&ServiceId=${data.serviceId}`);
    // if (serviceId) {
    //   serviceUpdateMutate({
    //     id: serviceId,
    //     moduleId: parseInt(data.moduleId),
    //     serviceName: data.serviceName,
    //   });
    // } else {
    //   serviceAddMutate({
    //     moduleId: parseInt(data.moduleId),
    //     serviceName: data.serviceName,
    //   });
    // }
  };
  // service update handler
  const serviceUpdateHandler = (id) => {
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
      <PageTitle activeMenu="Menu" motherMenu="Security" pageContent="Menu" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Menu Search</h4>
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
                          htmlFor="val-roleId"
                        >
                          Role Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-roleId"
                            name="val-roleId"
                            defaultValue={""}
                            {...register("roleId")}
                          >
                            <option value={""}>Please select role</option>
                            {roles?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleService.roleId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.roleId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-moduleId"
                        >
                          Module Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-moduleId"
                            name="val-moduleId"
                            defaultValue={""}
                            {...register("moduleId")}
                            onChange={(e) => setModuleId(e.target.value)}
                          >
                            <option value={""}>Please select module</option>
                            {modules?.map(({ name, id }) => (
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-serviceId"
                        >
                          Service Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className=" form-select"
                            id="val-serviceId"
                            name="val-serviceId"
                            defaultValue={""}
                            {...register("serviceId")}
                          >
                            <option value={""}>Please select service</option>
                            {services?.map(({ name, id }) => (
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
                              {errors.serviceId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={serviceLoading}
                          >
                            {serviceLoading ? `Searching...` : "Search"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              reset();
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
              <h4 className="card-title">Menu List</h4>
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
              <RoleWiseMenuTable
                allMenu={allMenu}
                allMenuLoading={allMenuLoading}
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

export default RoleWiseMenu;
