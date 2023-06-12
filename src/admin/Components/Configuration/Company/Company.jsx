import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import CompanyTable from "./CompanyTable";

const Company = () => {
  const [companyId, setCompanyId] = useState("");
  const searchRef = useRef(null);

  // getting company data
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [companyName, setCompanyName] = useState("");
  const [allcompanies, setAllCompanies] = useState([]);
  const [singleCompany, setSingleCompany] = useState({});
  const [allOrganizations, setAllOrganizations] = useState([]);

  const { isLoading: allCompaniesLoading, refetch } = useQuery(
    [
      `/api/Company/GetAll?CompanyName=${companyName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllCompanies(res);
        } else {
          setCompanyName("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        toast.error("Unexpected Error");
      },
    }
  );

  //getting organizations
  const {
    isLoading: allOrganizationsLoading,
    data: { data: organizations = [] } = {},
  } = useQuery(
    [`/api/Organization/DropdownForOrganization`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        if (res.isSuccess) {
          setAllOrganizations(res);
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

  //company create schema
  let organizationData = organizations?.map((item = {}) => `${item?.id}`);
  const company_schema = yup
    .object({
      companyName: yup.string().required("Company is required"),
      organizationId: yup
        .mixed()
        .oneOf(organizationData ?? [], "Choose a organization")
        .required(),
    })
    .required();

  // company create mutation
  const { mutate: companyAddMutate, isLoading: companyLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Company/Add", payload),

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

  // company update mutation
  const { mutate: companyUpdateMutate, isLoading: companyUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Company/Update", payload),

      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
            reset();
            setCompanyId("");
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

  // company submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(company_schema),
  });

  const onSubmit = (data) => {
    if (companyId) {
      companyUpdateMutate({
        id: companyId,
        companyName: data.companyName,
        organizationId: parseInt(data.organizationId),
      });
    } else {
      companyAddMutate(data);
    }
  };
  // company update handler
  const companyUpdateHandler = (id) => {
    reset();
    setCompanyId(id);
  };

  // getting single company
  const { isLoading: singleCompanyLoading } = useQuery(
    [`/api/Company/Get?CompanyId=${companyId}`, companyId],

    {
      enabled: !!companyId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("companyName", res.data.companyName);
          setValue("organizationId", `${res.data.organizationId}`);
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
    setCompanyName(searchRef.current.value);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Company"
        motherMenu="Configuration"
        pageContent="Company"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {companyId ? "Update" : "Add"} Company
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
                          htmlFor="val-company-name"
                        >
                          Company Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-company-name"
                            name="val-company-name"
                            placeholder="Enter company name"
                            {...register("companyName")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.companyName?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-organization-name"
                        >
                          Organization Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            defaultValue={""}
                            {...register("organizationId")}
                          >
                            <option value={""} hidden>
                              Please select organization
                            </option>
                            {organizations?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleCompany.companyId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.organizationId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!companyId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={companyLoading}
                            >
                              {companyLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCompanyId("");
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
              <h4 className="card-title">Companies List</h4>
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
              <CompanyTable
                allcompanies={allcompanies}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                companyUpdateHandler={companyUpdateHandler}
                allCompaniesLoading={allCompaniesLoading}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
