import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifySuccess } from "../../SharedLayouts/Toaster";
import CompanyTable from "./CompanyTable";

const Company = () => {
  const [companyId, setCompanyId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  // getting company data
  const { page, size, setPage, setSize } = useUrlPagination();
  const [searchParam, setSearchParam] = useState("");
  const [singleCompany, setSingleCompany] = useState("");

  const {
    isLoading: allCompaniesLoading,
    refetch,
    data: allcompanies,
  } = useQuery(
    [
      `/api/Company/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        // Go one page back
        if (page > 1 && page * size - size >= data?.totalRecords) {
          setPage((page) => page - 1);
        }
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //getting organizations
  const { data: { data: organizations = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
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
      onError: handleOnErrorValidationMessage,
    }
  );

  // company update mutation
  const { mutate: companyUpdateMutate } = useMutation(
    (payload) => globalAxiosInstance.put("/api/Company/Update", payload),
    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        refetch();
        reset();
        setCompanyId("");
        setSingleCompany("");
      },
      onError: handleOnErrorValidationMessage,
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
    mode: "all",
    resolver: yupResolver(company_schema),
  });

  const onSubmit = (data) => {
    if (singleCompany?.id) {
      companyUpdateMutate({
        ...singleCompany,
        ...data,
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
    companyUpdateHandler(data);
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
              <TableSearchBar
                searchRef={searchRef}
                searchParam={searchParam}
                setSearchParam={setSearchParam}
                setPage={setPage}
              />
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
