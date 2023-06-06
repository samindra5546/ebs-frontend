import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import UserTable from "./UserTable";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const Users = () => {
  const [userId, setUserId] = useState("");
  const searchRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [userName, setUserName] = useState("");
  const [singleUser, setSingleUser] = useState({});
  const [allRoles, setAllRoles] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  //getting services data
  const { isLoading: allUserLoading, refetch } = useQuery(
    [
      `/api/User/GetAll?UserName=${userName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllUsers(res);
        } else {
          setUserName("");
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
  const { isLoading: allRolesLoading, data: { data: roles = [] } = {} } =
    useQuery(
      [`/api/Role/DropdownForRoles`],

      {
        cacheTime: 0,
        onSuccess: (res = []) => {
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

  //user create validation schema
  let rolesData = roles?.map((item = {}) => `${item?.id}`);
  const user_create_schema = yup
    .object({
      userName: yup.string().required("User name is required"),
      password: yup.string().required("Password is required"),
      emailId: yup
        .string()
        .email("Must enter valid email")
        .required("Email is required"),
      roleId: yup
        .mixed()
        .oneOf(rolesData ?? [], "Choose a Role")
        .required(),
    })
    .required();
  //user update validation schema
  const user_update_schema = yup
    .object({
      userName: yup.string().required("User name is required"),
      emailId: yup
        .string()
        .email("Must enter valid email")
        .required("Email is required"),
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
  // service user mutation
  const { mutate: userUpdateMutate, isLoading: userUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/User/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setUserId("");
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

  // user submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userId ? user_update_schema : user_create_schema),
  });

  const onSubmit = (data) => {
    console.log(data);
    if (userId) {
      userUpdateMutate({
        id: userId,
        userName: data.userName,
        emailId: data.emailId,
        roleId: data.roleId,
        isActive: data.isActive,
        isSuperAdmin: data.isSuperAdmin,
      });
    } else {
      userAddMutate(data);
    }
  };
  // service update handler
  const userUpdateHandler = (id) => {
    setUserId(id);
  };
  // getting single user
  const { isLoading: singleUserLoading } = useQuery(
    [`/api/User/Get?UserId=${userId}`, userId],

    {
      enabled: !!userId,
      onSuccess: (res) => {
        console.log(res);
        if (res.isSuccess) {
          setValue("userName", res.data.userName);
          //   setValue("password", res.data.password);
          setValue("emailId", res.data.emailId);
          setValue("roleId", `${res.data.roleId}`);
          setValue("isActive", res.data.isActive);
          setValue("isSuperAdmin", res.data.isSuperAdmin);
          setSingleUser(res.data);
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
    setUserName(searchRef.current.value);
  };
  return (
    <Fragment>
      <PageTitle activeMenu="User" motherMenu="Security" pageContent="User" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Create User</h4>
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
                          <span className="text-danger">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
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
                            <span className="text-danger">*</span>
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
                          htmlFor="val-emailId"
                        >
                          User Email
                          <span className="text-danger">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="email"
                            className="form-control"
                            id="val-emailId"
                            name="val-emailId"
                            placeholder="Enter email"
                            {...register("emailId")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.emailId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-roleId"
                        >
                          Role Name
                          <span className="text-danger">*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-roleId"
                            name="val-roleId"
                            defaultValue={""}
                            {...register("roleId")}
                          >
                            <option value={""}>Please Select Role</option>
                            {allRoles?.data?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleUser.roleId === id}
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
                          htmlFor="val-roleId"
                        >
                          Role Name
                          <span className="text-danger">*</span>
                        </label>
                        <div className="col-lg-6">
                          {/* <select
                            className="form-select"
                            id="val-roleId"
                            name="val-roleId"
                            defaultValue={""}
                            {...register("roleId")}
                          >
                            <option value={""}>Please Select Role</option>
                            {allRoles?.data?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleUser.roleId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select> */}
                          {/* <label for="exampleDataList" class="form-label">
                            Datalist example
                          </label> */}
                          <input
                            class="form-control"
                            list="datalistOptions"
                            id="exampleDataList"
                            placeholder="Type to search..."
                          />
                          <datalist id="datalistOptions">
                            {allRoles?.data?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleUser.roleId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </datalist>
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
                          isActive
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check">
                            <input
                              id="isActive"
                              className="form-check-input"
                              type="checkbox"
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
                          isSuperAdmin
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check">
                            <input
                              id="isSuperAdmin"
                              className="form-check-input"
                              type="checkbox"
                              {...register("isSuperAdmin")}
                            />
                            <label
                              htmlFor="isSuperAdmin"
                              className="form-check-label"
                            >
                              Is Superadmin
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isSuperadmin?.message}
                            </p>
                          )}
                        </div>
                      </div>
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
              <h4 className="card-title">User Table</h4>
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
