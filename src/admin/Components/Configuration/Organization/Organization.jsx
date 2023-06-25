import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import OrganizationTable from "./OrganizationTable";
import { AiOutlineCloseCircle } from "react-icons/ai";

const Organization = () => {
  const [organizationId, setOrganizationId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  // getting organization data
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [organizationName, setOrganizationName] = useState("");
  const [allOrganizations, setAllOrganizations] = useState([]);
  const [organizationUpdate, setOrganizationUpdate] = useState("");

  const { isLoading: allOrganizationsLoading, refetch } = useQuery(
    [
      `/api/Organization/GetAll?Name=${organizationName}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllOrganizations(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //organization create schema
  const org_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Organization name  required")
        .max(200, "Organization name should be less than 200 characters"),
    })
    .required();

  // organization create mutation
  const { mutate: orgAddMutate, isLoading: orgLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Organization/Add", payload),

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

  // organization update mutation
  const { mutate: orgUpdateMutate, isLoading: orgUpdateLoading } = useMutation(
    (payload) => globalAxiosInstance.put("/api/Organization/Update", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        reset();
        refetch();
        setOrganizationUpdate(null);
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );

  // organization submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(org_schema),
  });

  const onSubmit = (data) => {
    if (organizationUpdate?.id) {
      setOrganizationId(null);
      orgUpdateMutate({
        ...organizationUpdate,
        ...data,
      });
    } else {
      orgAddMutate(data);
    }
  };

  // organization update handler
  const organizationUpdateHandler = (data) => {
    clearErrors();
    setOrganizationUpdate(data);
    setOrganizationId(data?.id);
    setValue("name", data?.name);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  // getting single organization
  // const { isLoading: singleOrgLoading } = useQuery(
  //   [`/api/Organization/Get/${organizationId}`, organizationId],

  //   {
  //     enabled: !!organizationId,
  //     onSuccess: (res) => {
  //       clearErrors();
  //       setValue("name", res.data.name);
  //       setFocus("name");
  //       window.scrollTo({
  //         behavior: "smooth",
  //         top: inputFormRef.current?.offsetTop,
  //       });
  //     },
  //     onError: (error) => {
  //       toast.error(error.response.data.message);
  //     },
  //   }
  // );

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data?.name);
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setOrganizationName(searchRef.current.value);
  };

  const clearSearch = () => {
    setPage(1);
    setOrganizationName("");
    searchRef.current.value = "";
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Organization"
        motherMenu="Configuration"
        pageContent="Organization"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {organizationId ? "Update" : "Add"} Organization
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-orgname"
                        >
                          Organization Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-orgname"
                            name="val-orgname"
                            placeholder="Enter organization name"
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
                          {!organizationId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={orgLoading}
                            >
                              {orgLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          {organizationId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(organizationUpdate);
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
                              setOrganizationUpdate(null);
                              setOrganizationId(null);
                            }}
                            className="btn btn-danger"
                          >
                            {organizationId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">Organizations List</h4>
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
                  {Boolean(organizationName) && (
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
              <OrganizationTable
                allOrganizations={allOrganizations}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                organizationUpdateHandler={organizationUpdateHandler}
                allOrganizationsLoading={allOrganizationsLoading}
                refetch={refetch}
                reset={reset}
                setOrganizationId={setOrganizationId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Organization;
