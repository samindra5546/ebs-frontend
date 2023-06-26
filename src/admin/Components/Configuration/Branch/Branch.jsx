import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import PageTitle from "../../SharedLayouts/PageTitle";
import BranchTable from "./BranchTable";
import { AiOutlineCloseCircle } from "react-icons/ai";

const Branch = () => {
  const [branchId, setBranchId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [branchName, setBranchName] = useState("");
  const [singleBranch, setSingleBranch] = useState({});
  const [orgId, setOrgId] = useState("");
  const [allBranch, setAllBranch] = useState([]);

  //getting branch data
  const { isLoading: allBranchLoading, refetch } = useQuery(
    [
      `/api/Branch/GetAll?Name=${branchName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        setAllBranch(res);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );

  //getting Organization
  const {
    isLoading: allOrganizationLoading,
    data: { data: organiazation = [] } = {},
  } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onSuccess: (res = []) => {
        toast.error(res.message);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    }
  );
  //getting company
  const { isLoading: allCompanyLoading, data: { data: company = [] } = {} } =
    useQuery(
      [`/api/Company/DropdownForCompaniesByOrganizationId/${orgId}`, orgId],
      {
        enabled: !!orgId,
        onSuccess: () => {},
        onError: (error) => {
          toast.error(error.response.data.message);
        },
      }
    );

  //branch create validation schema
  let organiazationData = organiazation?.map((item = {}) => `${item?.id}`);
  let companyData = company?.map((item = {}) => `${item?.id}`);
  const branch_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Branch name is required")
        .max(200, "Branch name can not be more than 200 characters"),
      companyId: yup
        .mixed()
        .oneOf(companyData ?? [], "Choose a company")
        .required(),
      email: yup
        .string()
        .trim()
        .email("Must enter valid email")
        .required("Email is required")
        .max(200, "Email can not be more than 200 characters"),
      contactnumber: yup
        .string()
        .trim()
        .max(20, "Contact number can not be more than 20 characters"),
      facebookUrl: yup
        .string()
        .trim()
        .max(200, "Facebook url can not be more than 200 characters"),
      instagramUrl: yup
        .string()
        .trim()
        .max(200, "Instagram url can not be more than 200 characters"),
      youTubeUrl: yup
        .string()
        .trim()
        .max(200, "Youtube url can not be more than 200 characters"),
    })
    .required();

  // branch create mutation
  const { mutate: branchAddMutate, isLoading: branchLoading } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Branch/Add", payload),

    {
      onSuccess: (response) => {
        notifySuccess(response.data.message);
        reset();
        refetch();
        setSingleBranch(null);
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );
  // Branch update mutation
  const { mutate: branchUpdateMutate, isLoading: branchUpdateLoading } =
    useMutation(
      (payload) => globalAxiosInstance.put("/api/Branch/Update", payload),

      {
        onSuccess: (response) => {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setBranchId("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(branch_schema),
  });

  const onSubmit = (data) => {
    if (branchId) {
      branchUpdateMutate({
        id: branchId,
        companyId: parseInt(data.companyId),
        name: data.name,
        email: data.email,
        contactnumber: data.contactnumber,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        youTubeUrl: data.youTubeUrl,
      });
    } else {
      branchAddMutate({
        companyId: parseInt(data.companyId),
        name: data.name,
        email: data.email,
        contactnumber: data.contactnumber,
        facebookUrl: data.facebookUrl,
        instagramUrl: data.instagramUrl,
        youTubeUrl: data.youTubeUrl,
      });
    }
  };
  // service update handler
  const branchUpdateHandler = (data) => {
    clearErrors();
    setBranchId(data?.id);
    setSingleBranch(data);
    setOrgId(data?.organizationId);
    setValue("name", data?.name);
    setValue("organizationId", `${data?.organizationId}`);
    setValue("companyId", `${data?.companyId}`);
    setValue("email", `${data?.email}`);
    setValue("contactnumber", `${data?.contactnumber}`);
    setValue("facebookUrl", `${data?.facebookUrl}`);
    setValue("instagramUrl", `${data?.instagramUrl}`);
    setValue("youTubeUrl", `${data?.youTubeUrl}`);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    setOrgId(data?.organizationId);
    setValue("name", data.name);
    setValue("organizationId", `${data.organizationId}`);
    setValue("companyId", `${data.companyId}`);
    setValue("email", `${data.email}`);
    setValue("contactnumber", `${data.contactnumber}`);
    setValue("facebookUrl", `${data.facebookUrl}`);
    setValue("instagramUrl", `${data.instagramUrl}`);
    setValue("youTubeUrl", `${data.youTubeUrl}`);
    setFocus("name");
  };

  //search handler
  const searchHandler = () => {
    setPage(1);
    setBranchName(searchRef.current.value);
  };
  const clearSearch = () => {
    setPage(1);
    setBranchName("");
    searchRef.current.value = "";
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Branch"
        motherMenu="Configuration"
        pageContent="Branch"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {branchId ? "Update" : "Add"} Branch
              </h4>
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
                          htmlFor="val-branchName"
                        >
                          Branch Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-branchName"
                            name="val-branchName"
                            placeholder="Enter branch name"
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
                          htmlFor="val-modulename"
                        >
                          Organization Name
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            defaultValue={singleBranch?.organizationId}
                            {...register("organizationId")}
                            onChange={(e) => setOrgId(e.target.value)}
                          >
                            <option value={""} hidden>
                              Please select organization
                            </option>
                            {organiazation?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-modulename"
                        >
                          Company Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-skill"
                            name="val-skill"
                            defaultValue={singleBranch?.companyId}
                            {...register("companyId")}
                          >
                            <option value={""} hidden>
                              Please select company
                            </option>
                            {company?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.companyId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-email"
                        >
                          Email
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="email"
                            className="form-control"
                            id="val-email"
                            name="val-email"
                            placeholder="Enter email address"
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
                          htmlFor="val-contactNo"
                        >
                          Contact No
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-contactNo"
                            name="val-contactNo"
                            placeholder="Enter Contact Number"
                            {...register("contactnumber")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.contactnumber?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-facebook"
                        >
                          Facebook
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-facebook"
                            name="val-facebook"
                            placeholder="Enter Facebook url"
                            {...register("facebookUrl")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.facebookUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-instagram"
                        >
                          Instagram
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-instagram"
                            name="val-instagram"
                            placeholder="Enter instagram url"
                            {...register("instagramUrl")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.instagramUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-youtube"
                        >
                          YouTube
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-youtube"
                            name="val-youtube"
                            placeholder="Enter youtube url"
                            {...register("youTubeUrl")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.youTubeUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!branchId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchLoading}
                            >
                              {branchLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={branchUpdateLoading}
                            >
                              {branchUpdateLoading ? "Updating..." : "Update"}
                            </button>
                          )}
                          {branchId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleBranch);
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
                              setBranchId("");
                            }}
                            className="btn btn-danger"
                          >
                            {branchId ? "Cancel" : "Reset"}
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
              <h4 className="card-title col-lg-8">Branches List</h4>
              <div className="col-lg-4 d-flex gap-2 justify-content-end">
                <div className="search-input">
                  <input
                    type="text"
                    className="form-control"
                    id="val-search"
                    name="val-search"
                    placeholder="Search"
                    ref={searchRef}
                  />
                  {Boolean(branchName) && (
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
              <BranchTable
                allBranch={allBranch}
                allBranchLoading={allBranchLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                branchUpdateHandler={branchUpdateHandler}
                refetch={refetch}
                reset={reset}
                setBranchId={setBranchId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Branch;
