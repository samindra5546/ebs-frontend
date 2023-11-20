import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import useUrlPagination from "../../hooks/useUrlPagination";
import TableSearchBar from "../Common/TableComponents/TableSearchBar";
import PageTitle from "../SharedLayouts/PageTitle";
import RolesTable from "./RolesTable";
import useFlightCreate from "../../hooks/useFlightCreate";
import useFlightUpdate from "../../hooks/useFlightUpdate";

const Roles = () => {
  const [roleId, setRoleId] = useState("");
  const inputFormRef = useRef(null);

  //getting roles data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleRole, setSingleRole] = useState({});

  const {
    isLoading: allRolesLoading,
    refetch,
    data: { data: allRoles = {} } = {},
  } = useQuery(
    [
      `/api/Role/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //role create schema
  const role_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Role is required")
        .max(200, "Role should be less than 200 characters"),
    })
    .required();

  // role create mutation
  const { mutate: roleAddMutate, isLoading: roleLoading } = useFlightCreate({
    endpoint: "/api/Role/Add",
    onSuccess: () => {
      reset();
      refetch();
    },
  });
  // role update mutation
  const { mutate: roleUpdateMutate } = useFlightUpdate({
    endpoint: "/api/Role/Update",
    onSuccess: () => {
      refetch();
      reset();
      setRoleId("");
    },
  });

  // role submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(role_schema),
  });

  const onSubmit = (data) => {
    if (roleId) {
      roleUpdateMutate({
        id: roleId,
        name: data.name,
      });
    } else {
      roleAddMutate(data);
    }
  };
  // role update handler
  const roleUpdateHandler = (data) => {
    setRoleId(data?.id);
    setSingleRole(data);
    clearErrors();
    setValue("name", data.name);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data.name);
    setFocus("name");
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Roles" motherMenu="User Management" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">{roleId ? `Update` : `Add`} Role</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-rolename"
                        >
                          Role Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-rolename"
                            name="val-rolename"
                            placeholder="Enter role name"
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
                          {roleId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleRole);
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
                              setRoleId("");
                            }}
                            className="btn btn-danger"
                          >
                            {roleId ? "Cancel" : "Reset"}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title ">Roles List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <RolesTable
                data={allRoles}
                dataLoading={allRolesLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={roleUpdateHandler}
                refetch={refetch}
                reset={reset}
                setRoleId={setRoleId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Roles;
