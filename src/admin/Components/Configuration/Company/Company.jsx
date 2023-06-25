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
import { AiOutlineCloseCircle } from "react-icons/ai";

const Company = () => {
  const [companyId, setCompanyId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  // getting company data
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [companyName, setCompanyName] = useState("");
  const [allcompanies, setAllCompanies] = useState([]);
  const [singleCompany, setSingleCompany] = useState("");

  const { isLoading: allCompaniesLoading, refetch } = useQuery(
    [
      `/api/Company/GetAll?Name=${companyName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllCompanies(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //getting organizations
  const {
    isLoading: allOrganizationsLoading,
    data: { data: organizations = [] } = {},
  } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {},
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    }
  );

  //company create schema
  let organizationData = organizations?.map((item = {}) => `${item?.id}`);
  const company_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Company name is required")
        .max(200, "Company name should be less than 200 characters"),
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
        notifySuccess(response.data.message);
        reset();
        refetch();
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );

  // company update mutation
  const { mutate: companyUpdateMutate, isLoading: companyUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Company/Update", payload),
      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setCompanyId("");
          setSingleCompany("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );

  // company submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(company_schema),
  });

  const onSubmit = (data) => {
    if (companyId) {
      companyUpdateMutate({
        id: companyId,
        name: data.name,
        organizationId: parseInt(data.organizationId),
      });
    } else {
      companyAddMutate(data);
    }
  };
  // company update handler
  const companyUpdateHandler = (data) => {
    setSingleCompany(data);
    setCompanyId(data?.id);
    clearErrors();
    setValue("name", data.name);
    setValue("organizationId", `${data.organizationId}`);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    clearErrors();
    setValue("name", data.name);
    setValue("organizationId", `${data.organizationId}`);
  };

  // getting single company
  const { isLoading: singleCompanyLoading } = useQuery(
    [`/api/Company/Get/${companyId}`, companyId],

    {
      enabled: !!companyId,
      onSuccess: (res) => {
        clearErrors();
        setValue("name", res.data.name);
        setValue("organizationId", `${res.data.organizationId}`);
        setFocus("name");
        window.scrollTo({
          behavior: "smooth",
          top: inputFormRef.current?.offsetTop,
        });
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //search handler
  const searchHandler = () => {
    setPage(1);
    setCompanyName(searchRef.current.value);
  };

  const clearSearch = () => {
    setPage(1);
    setCompanyName("");
    searchRef.current.value = "";
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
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
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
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
                            defaultValue={singleCompany.organizationId}
                            {...register("organizationId")}
                          >
                            <option value={""} hidden>
                              Please select organization
                            </option>
                            {organizations?.map(({ name, id }) => (
                              <option value={id} key={id}>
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
                          {companyId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleCompany);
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
                              setCompanyId("");
                            }}
                            className="btn btn-danger"
                          >
                            {companyId ? "Cancel" : "Reset"}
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
                <div className="search-input">
                  <input
                    type="text"
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                  />
                  {Boolean(companyName) && (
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
              <CompanyTable
                allcompanies={allcompanies}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                companyUpdateHandler={companyUpdateHandler}
                allCompaniesLoading={allCompaniesLoading}
                refetch={refetch}
                reset={reset}
                setCompanyId={setCompanyId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
