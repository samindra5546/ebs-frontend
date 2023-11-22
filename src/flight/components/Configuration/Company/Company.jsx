import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import { useConfigurationContext } from "../../../context/ConfigurationProvider";
import { imageDimensionChecker } from "../../../helpers/utilities";
import useFlightCreate from "../../../hooks/useFlightCreate";
import useFlightUpdate from "../../../hooks/useFlightUpdate";
import useUrlPagination from "../../../hooks/useUrlPagination";
import ImageDropzone from "../../Common/ImageDropzone";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import CompanyTable from "./CompanyTable";

const Company = () => {
  const [companyId, setCompanyId] = useState("");
  const inputFormRef = useRef(null);

  // getting company data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const CompanyImageWidth = ImageConfiguration?.CompanyImageWidth;
  const CompanyImageWidthHeight = ImageConfiguration?.CompanyImageWidthHeight;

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
        rollbackPageByRecords(data?.totalRecords);
      },
    },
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
    },
  );

  // getting Ticket histoy details data
  const {
    data: { data: companyDetailsData = {} } = {},
    refetch: companyDetailsDataRefetch,
  } = useQuery([`/api/Company/Get/${companyId}`], {
    enabled: !!companyId,
    cacheTime: 0,
    onSuccess: ({ data: response }) => {
      updateFormData(response);
    },
  });

  //company create schema
  let organizationData = organizations?.map((item = {}) => `${item?.id}`);
  const company_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Company name is required")
        .max(200, "Company name should be less than 200 characters"),
      email: yup
        .string()
        .required("Email can not be empty")
        .email("Must be a valid email"),
      phone: yup
        .string()
        .required("Phone number can not be empty")
        .matches(/^\d{11}$/, "Phone number must be 11 digits"),
      organizationId: yup
        .mixed()
        .oneOf(organizationData ?? [], "Choose a organization")
        .required(),
      addressFirstLine: yup.string().required("Address one is required"),
      addressSecondLine: yup.string().required("Address two is required"),
      logo: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              `Image should be width ${CompanyImageWidth}px and height ${CompanyImageWidthHeight}px`,
              async (value) =>
                await imageDimensionChecker(
                  CompanyImageWidth,
                  CompanyImageWidthHeight,
                  value,
                ),
            )
            .required("logo is required");
        } else {
          return yup.string().required();
        }
      }),
    })
    .required();

  // company create mutation
  const { mutate: companyAddMutate, isLoading: companyLoading } =
    useFlightCreate({
      endpoint: "/api/Company/Add",
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      },
    });

  // company update mutation
  const { mutate: companyUpdateMutate } = useFlightUpdate({
    endpoint: "/api/Company/Update",
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setCompanyId("");
    },
  });

  // company submit form
  const {
    control,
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

  // on submit
  const onSubmit = (data) => {
    setValue("logo", typeof data.logo === "object" ? data.logo : null);
    const mutateFunction = companyId ? companyUpdateMutate : companyAddMutate;
    mutateFunction(data);
  };
  // company update handler
  const updateFormData = (data) => {
    setCompanyId(data?.id);
    clearErrors();
    setValue("id", data.id);
    setValue("name", data.name);
    setValue("email", data.email);
    setValue("phone", data.phone);
    setValue("organizationId", `${data.organizationId}`);
    setValue("addressFirstLine", data.addressFirstLine);
    setValue("addressSecondLine", data.addressSecondLine);
    setValue("logo", data.logoUrl);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const updateHandler = (id) => {
    setCompanyId(id);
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

                      {/* company phone number  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-company-phone"
                        >
                          Phone
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-company-phone"
                            name="val-company-phone"
                            placeholder="Enter company phone"
                            {...register("phone")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.phone?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* company Email  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-company-email"
                        >
                          Email
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="email"
                            className="form-control"
                            id="val-company-email"
                            name="val-company-email"
                            placeholder="Enter company email"
                            {...register("email")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.email?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Logo
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Width: ${CompanyImageWidth}px X Height: ${CompanyImageWidthHeight}px)`}
                            aspectRatioInfo={
                              CompanyImageWidth / CompanyImageWidthHeight
                            }
                            registerName={"logo"}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* orgranization name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-organizationId"
                        >
                          Organization Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-organizationId"
                            name="val-organizationId"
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
                      {/* Address 1 input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-address-one"
                        >
                          Address 01<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-address-one"
                            name="address-one"
                            rows="4"
                            placeholder="Write your address here..."
                            {...register("addressFirstLine")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.addressFirstLine?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Address 02 input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-address-two"
                        >
                          Address 02<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-address-two"
                            name="address-two"
                            rows="4"
                            placeholder="Write your address here..."
                            {...register("addressSecondLine")}
                          ></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.addressSecondLine?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action button  */}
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
                                companyDetailsDataRefetch();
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Companies List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CompanyTable
                data={allcompanies}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                allCompaniesLoading={allCompaniesLoading}
                refetch={refetch}
                reset={reset}
                updateHandler={updateHandler}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
