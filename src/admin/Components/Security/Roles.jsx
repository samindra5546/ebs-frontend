import React, { Fragment, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../SharedLayouts/PageTitle";
import { Card, Col, Table } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import Loader from "../SharedLayouts/Loader";
import CustomPagination from "../SharedLayouts/CustomPagination";
import RolesTable from "./RolesTable";
import { toast } from "react-toastify";
import { useEffect } from "react";

const Roles = () => {
  const [roleId, setRoleId] = useState("");
  const [singleRole, setSingleRole] = useState({});
  const searchRef = useRef(null);

  //getting roles data
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(6);
  const [roleName, setRoleName] = useState("");
  const [allRoles, setAllRoles] = useState([]);

  const { isLoading: allRolesLoading, refetch } = useQuery(
    [
      `/api/Role/GetAll?RoleName=${roleName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllRoles(res);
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

  //role create schema
  const role_schema = yup
    .object({
      roleName: yup.string().required("Role is required"),
    })
    .required();
  // role create mutation
  const { mutate: roleAddMutate, isLoading: roleLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Role/Add", payload),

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
  // role update mutation
  const { mutate: roleUpdateMutate, isLoading: roleUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Role/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setRoleId("");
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
    resolver: yupResolver(role_schema),
  });

  const onSubmit = (data) => {
    if (roleId) {
      roleUpdateMutate({
        id: roleId,
        roleName: data.roleName,
      });
    } else {
      roleAddMutate(data);
    }
  };
  // role update handler
  const roleUpdateHandler = (id) => {
    setRoleId(id);
  };
  // getting single role
  const { isLoading: singleRoleLoading } = useQuery(
    [`/api/Role/Get?RoleId=${roleId}`, roleId],

    {
      enabled: !!roleId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("roleName", res.data.roleName);
          setSingleRole(res.data);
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
    setRoleName(searchRef.current.value);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Roles" motherMenu="Security" pageContent="Roles" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Role</h4>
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
                          htmlFor="val-rolename"
                        >
                          Role Name
                          <span className="text-danger">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-rolename"
                            name="val-rolename"
                            placeholder="Enter role name"
                            {...register("roleName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.roleName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!roleId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={roleLoading}
                            >
                              {roleLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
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
          <div className="card">
            <div className="card-header row">
              <h4 className="card-title col-lg-8">Roles Table</h4>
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
              {allRolesLoading ? (
                <Loader loading={allRolesLoading} />
              ) : (
                <RolesTable
                  allRoles={allRoles}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  roleUpdateHandler={roleUpdateHandler}
                  allRolesLoading={allRolesLoading}
                  refetch={refetch}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Roles;
