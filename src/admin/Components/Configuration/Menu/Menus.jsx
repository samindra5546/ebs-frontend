import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useReducer } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import useMenuLogicHandler from "../../Security/RoleWiseMenu/useMenuLogicHandler";
import { notifyError } from "../../SharedLayouts/Toaster";
import ReactTreeView from "../../SharedLayouts/ReactTreeView/ReactTreeView";
import Demo from "../../SharedLayouts/ReactTreeView/Test";

const Menus = () => {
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
    isLoading: allMenuLoading,
    refetch,
    data: allMenu = {},
  } = useQuery(
    [
      `/api/RoleWiseMenu/roleWiseMenu?RoleId=${roleId}&ServiceId=${serviceId}&PageNumber=${page}&PageSize=1000`,
      serviceId,
    ],

    {
      enabled: !!serviceId,
      cacheTime: 0,
      onSuccess: (res) => {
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

  //getting Roles
  const { isLoading: allRoleLoading, data: { data: roles = [] } = {} } =
    useQuery(
      [`/api/Role/DropdownForRoles`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {
          if (res.isSuccess) {
          } else {
            notifyError(res.message);
          }
        },
        onError: (error) => {
          console.log(error);
          notifyError("Unexpected Error");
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
    reset();
    setServiceId(id);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Menu" motherMenu="Security" pageContent="Menu" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Menu</h4>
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
                            // {...register("moduleId")}
                            onChange={(e) => {
                              setModuleId(e.target.value);
                              setServiceId("");
                            }}
                            value={moduleId}
                          >
                            <option value={""} hidden>
                              Please select module
                            </option>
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
                            // {...register("serviceId")}
                            onChange={(e) => setServiceId(e.target.value)}
                            value={serviceId}
                          >
                            <option value={""} hidden>
                              Please select service
                            </option>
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
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="row">
            <div className="col-xl-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="heading  mb-0">Menu Tree</h4>
                </div>
                <div className="card-body p-4">
                  <ReactTreeView />
                  {/* <Demo /> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Menus;
