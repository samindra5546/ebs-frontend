import React, { Fragment } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../SharedLayouts/PageTitle";
import { Card, Col, Table } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import Loader from "../SharedLayouts/Loader";

const Roles = () => {
  //role schema
  const role_schema = yup
    .object({
      roleName: yup.string().required("Role is required"),
    })
    .required();

  const { mutate, isLoading: roleLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Role/Add", payload),

    {
      onSuccess: (response) => {
        console.log(response);
        if (response.data.isSuccess) {
          notifySuccess(response.data.message);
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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(role_schema),
  });
  const onSubmit = (data) => {
    mutate(data);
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
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={roleLoading}
                          >
                            {roleLoading ? `Saving...` : "Save"}
                          </button>
                          <button type="submit" className="btn btn-primary">
                            Update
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
            <div className="card-header row">
              <h4 className="card-title col-lg-8">Roles Table</h4>
              <div className="col-lg-4 d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Search"
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </div>
            </div>
            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered"
              >
                <thead className="thead-primary">
                  <tr>
                    <th scope="col" className="w-25">
                      SL
                    </th>
                    <th scope="col">Role Name</th>
                    <th scope="col" className="w-25">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>1</th>
                    <td>Admin</td>
                    <td>
                      <div className="d-flex">
                        <Link
                          href="#"
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </Link>
                        <Link
                          href="#"
                          className="btn btn-danger shadow btn-xs sharp"
                        >
                          <i className="fa fa-trash"></i>
                        </Link>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Roles;
