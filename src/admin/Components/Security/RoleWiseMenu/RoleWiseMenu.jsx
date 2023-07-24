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
import { useReducer } from "react";
import useMenuLogicHandler from "./useMenuLogicHandler";

const RoleWiseMenu = () => {
  const [roleId, setRoleId] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [url, setUrl] = useState("");
  const searchRef = useRef(null);
  const { menuDispatch, menus } = useMenuLogicHandler();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [serviceName, setServiceName] = useState("");
  const [singleService, setSingleService] = useState({});
  const [allModules, setAllModules] = useState([]);

  //getting services data
  const {
    isLoading: allMenuLoading,
    refetch,
    data: allMenu = {},
  } = useQuery(
    [
      `/api/RoleWiseMenu/GetAll?RoleId=${roleId}&ServiceId=${serviceId}`,
      serviceId,
    ],

    {
      enabled: !!serviceId,
      cacheTime: 0,
      onSuccess: (res) => {
        // console.log(res);
        menuDispatch({ type: "GetAllMenu", payload: res.data });
      },
      onError: (error) => {
        notifyError(error.message);
      },
    }
  );
  // console.log(allMenu);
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
      [`/api/Service/DropdownForServicesByModuleId/${moduleId}`, moduleId],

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
                <form className="form-valide" action="#" method="post">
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
                            // {...register("roleId")}
                            onChange={(e) => {
                              setRoleId(e.target.value);
                              setModuleId("");
                              setServiceId("");
                            }}
                            value={roleId}
                          >
                            <option value={""} hidden>
                              Please select role
                            </option>
                            {roles?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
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
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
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
                            value={serviceId}
                            className=" form-select"
                            id="val-serviceId"
                            name="val-serviceId"
                            // {...register("serviceId")}
                            onChange={(e) => setServiceId(e.target.value)}
                          >
                            <option value={""} hidden>
                              Please select service
                            </option>
                            {services?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        {Boolean(allMenu?.data?.length) && (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title col-lg-8">Menu Table</h4>
              </div>
              <div className="card-body">
                <RoleWiseMenuTable
                  allMenu={allMenu}
                  allMenuLoading={allMenuLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  menuDispatch={menuDispatch}
                  menus={menus}
                  roleId={roleId}
                  serviceId={serviceId}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default RoleWiseMenu;
