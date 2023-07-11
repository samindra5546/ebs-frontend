import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { AiOutlineCloseCircle } from "react-icons/ai";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import UserTable from "./UserTable";

const Users = () => {
  const [userId, setUserId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [userName, setUserName] = useState("");
  const [singleUser, setSingleUser] = useState({});

  //getting all users data
  const {
    isLoading: allUserLoading,
    refetch,
    data: { data: allUsers = {} } = {},
  } = useQuery(
    [
      `/api/User/GetAll?UserName=${userName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );

  //getting roles
  const { data: { data: roles = [] } = {} } = useQuery(
    [`/api/Role/DropdownForRoles`],
    {
      cacheTime: 0,
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );

  //user create validation schema
  let rolesData = roles?.map((item = {}) => `${item?.id}`);

  const user_create_schema = yup
    .object({
      userName: yup
        .string()
        .trim()
        .required("User name is required")
        .max(200, "User name should be less than 200 characters"),
      password: yup
        .string()
        .trim()
        .required("Password is required")
        .max(200, "Password should be less than 200 characters"),
      email: yup
        .string()
        .trim()
        .email("Must enter valid email")
        .required("Email is required")
        .max(200, "Email should be less than 200 characters"),
      roleId: yup
        .mixed()
        .oneOf(rolesData ?? [], "Choose a Role")
        .required(),
    })
    .required();

  //user update validation schema
  const user_update_schema = yup
    .object({
      userName: yup
        .string()
        .trim()
        .required("User name is required")
        .max(200, "User name should be less than 200 characters"),
      email: yup
        .string()
        .trim()
        .email("Must enter valid email")
        .required("Email is required")
        .max(200, "Email should be less than 200 characters"),
      roleId: yup
        .mixed()
        .oneOf(rolesData ?? [], "Choose a Role")
        .required(),
    })
    .required();

  // user create mutation
  const { mutate: userAddMutate, isLoading: userLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/User/Add", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
      },
      onError: ({ response }) => {
        notifyError(response?.data?.message);
      },
    }
  );
  // user update mutation
  const { mutate: userUpdateMutate, isLoading: userUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/User/Update", payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          setUserId("");
          refetch();
          reset();
        },
        onError: ({ response }) => {
          notifyError(response?.data?.message);
        },
      }
    );

  // user submit form
  const {
    register,
    handleSubmit,
    setFocus,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userId ? user_update_schema : user_create_schema),
  });

  const onSubmit = (data) => {
    if (userId) {
      userUpdateMutate({
        id: userId,
        userName: data.userName,
        email: data.email,
        roleId: data.roleId,
        isActive: data.isActive,
        isSuperAdmin: data.isSuperAdmin,
      });
    } else {
      userAddMutate(data);
    }
  };

  // user update handler
  const userUpdateHandler = (data) => {
    setSingleUser(data);
    clearErrors();
    setUserId(data?.id);
    setValue("userName", data.userName);
    setValue("email", data.email);
    setValue("roleId", `${data.roleId}`);
    setValue("isActive", data.isActive);
    setValue("isSuperAdmin", data.isSuperAdmin);
    setFocus("userName");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    setUserId(data?.id);
    setValue("userName", data.userName);
    setValue("email", data.email);
    setValue("roleId", `${data.roleId}`);
    setValue("isActive", data.isActive);
    setValue("isSuperAdmin", data.isSuperAdmin);
    setFocus("name");
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setUserName(searchRef.current.value);
  };

  const clearSearch = () => {
    setPage(1);
    searchRef.current.value = "";
    setUserName("");
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="User" motherMenu="Security" pageContent="User" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">{userId ? "Update" : "Add"} User</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-userName"
                        >
                          User Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="text"
                            className="form-control"
                            id="val-userName"
                            name="val-userName"
                            placeholder="Enter user name"
                            {...register("userName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.userName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {!userId && (
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-4 col-form-label"
                            htmlFor="val-password"
                          >
                            User Password
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-6">
                            <input
                              type="password"
                              className="form-control"
                              id="val-password"
                              name="val-password"
                              placeholder="Enter password"
                              {...register("password")}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.password?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-email"
                        >
                          User Email
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="email"
                            className="form-control"
                            id="val-email"
                            name="val-email"
                            placeholder="Enter email"
                            {...register("email")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.email?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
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
                            {...register("roleId")}
                          >
                            <option value={""} hidden>
                              Please Select Role
                            </option>
                            {roles?.map(({ name, id }) => (
                              <option value={id} key={id}>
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
                          htmlFor="val-isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isActive"
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              {...register("isActive")}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label"
                            >
                              Is Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isSuperAdmin"
                        >
                          Is Super Admin
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isSuperAdmin"
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              {...register("isSuperAdmin")}
                            />
                            <label
                              htmlFor="isSuperAdmin"
                              className="form-check-label"
                            >
                              Is Super Admin
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isSuperadmin?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!userId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={userLoading}
                            >
                              {userLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={userUpdateLoading}
                            >
                              {userUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {userId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleUser);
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
                              setUserId("");
                            }}
                            className="btn btn-danger"
                          >
                            {userId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Users List</h4>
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
                  {Boolean(userName) && (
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
              <UserTable
                allUsers={allUsers}
                allUserLoading={allUserLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                userUpdateHandler={userUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Users;
