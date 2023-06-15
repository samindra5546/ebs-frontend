import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import PageTitle from "../../SharedLayouts/PageTitle";
import ServiceTable from "../../Security/ServiceTable";
import SupplierTypeTable from "./SupplierTypesTable";

const SupplierTypes = () => {
    const [moduleId, setModuleId] = useState("");
    const [branchId, setBranchId] = useState("");
    const searchRef = useRef(null);

    const [page, setPage] = useState(1);
    const [size, setSize] = useState(10);
    const [branchName, setBranchName] = useState("");
    const [singleBranch, setSingleBranch] = useState({});
    const [allOrganization, setAllOrganization] = useState([]);
    const [allCompany, setAllCompany] = useState([]);
    const [orgId, setOrgId] = useState("");
    const [allBranch, setAllBranch] = useState([]);
    // console.log(allOrganization.data);

    //getting branch data
    const { isLoading: allBranchLoading, refetch } = useQuery(
        [
            `/api/Branch/GetAll?BranchName=${branchName}&PageNumber=${page}&PageSize=${size}`,
        ],

        {
            cacheTime: 0,
            onSuccess: (res) => {
                if (res.isSuccess) {
                    //setAllBranch(res);
                } else {
                    setBranchName("");
                    toast.error(res.message);
                }
            },
            onError: (error) => {
                console.log(error);
                toast.error("Unexpected Error");
            },
        }
    );

    //getting Organization
    const {
        isLoading: allOrganizationLoading,
        data: { data: organiazation = [] } = {},
    } = useQuery(
        [`/api/Organization/DropdownForOrganization`],

        {
            cacheTime: 0,
            onSuccess: (res = []) => {
                if (!res?.isSuccess) {
                    //   setAllOrganization(res);
                    // } else {
                    toast.error(res.message);
                }
            },
            onError: (error) => {
                console.log(error);
                toast.error("Unexpected Error");
            },
        }
    );
    //getting company
    const { isLoading: allCompanyLoading, data: { data: company = [] } = {} } =
        useQuery(
            [`/api/Company/DropdownForCompanies?OrganizationId=${orgId}`, orgId],
            {
                enabled: !!orgId,
                onSuccess: (res) => {
                    if (!res?.isSuccess) {
                        //   setAllCompany(res);
                        // } else {
                        toast.error(res.message);
                    }
                },
                onError: (error) => {
                    console.log(error);
                    toast.error("Unexpected Error");
                },
            }
        );

    //branch create validation schema
    let organiazationData = organiazation?.map((item = {}) => `${item?.id}`);
    let companyData = company?.map((item = {}) => `${item?.id}`);
    const service_schema = yup
        .object({
            name: yup.string().required("Name is required")
        })
        .required();

    // branch create mutation
    const { mutate: branchAddMutate, isLoading: branchLoading } = useMutation(
        (payload) => globalAxiosInstance.post("/api/Branch/Add", payload),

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
    // service Branch mutation
    const { mutate: branchUpdateMutate, isLoading: branchUpdateLoading } =
        useMutation(
            (payload) => globalAxiosInstance.put("/api/Branch/Update", payload),

            {
                onSuccess: (response) => {
                    if (response.data.isSuccess) {
                        notifySuccess(response.data.message);
                        refetch();
                        reset();
                        setBranchId("");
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

    // Module submit form
    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(service_schema),
    });

    const onSubmit = (data) => {
        console.log("data", data);
        setAllBranch(pre=>[...pre,data])
        // if (branchId) {
        //     branchUpdateMutate({
        //         id: branchId,
        //         companyId: parseInt(data.companyId),
        //         branchName: data.branchName,
        //     });
        // } else {
        //     branchAddMutate({
        //         companyId: parseInt(data.companyId),
        //         branchName: data.branchName,
        //     });
        // }
    };
    // service update handler
    const branchUpdateHandler = (id) => {
        reset();
        setBranchId(id);
    };
    // getting single branch
    const { isLoading: singleBranchLoading } = useQuery(
        [`/api/Branch/Get?BranchId=${branchId}`, branchId],

        {
            enabled: !!branchId,
            onSuccess: (res) => {
                if (res.isSuccess) {
                    setOrgId(res.data.organizationId);
                    setValue("branchName", res.data.branchName);
                    setValue("organizationId", `${res.data.organizationId}`);
                    setValue("companyId", `${res.data.companyId}`);
                    setSingleBranch(res.data);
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
        setBranchName(searchRef.current.value);
    };

    return (
        <Fragment>
            <PageTitle
                activeMenu="Supplier Type"
                motherMenu="Configuration"
                pageContent="Supplier Type"
            />

            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header">
                            <h4 className="card-title">
                                {branchId ? "Update" : "Add"} Supplier Type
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
                                                    htmlFor="val-name"
                                                >
                                                    Name
                                                    <span className="text-danger">&nbsp;*</span>
                                                </label>
                                                <div className="col-lg-6">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        id="val-name"
                                                        name="val-name"
                                                        placeholder="Enter name"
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
                                                    htmlFor="val-description"
                                                >
                                                    Description
                                                    {/* <span className="text-danger">&nbsp;*</span> */}
                                                </label>
                                                <div className="col-lg-6">
                                                    <textarea
                                                        className="form-txtarea form-control"
                                                        id="val-description"
                                                        name="val-description"
                                                        rows="3"
                                                        placeholder="Add description...."
                                                        {...register("description")}
                                                    ></textarea>
                                                    {errors && (
                                                        <p className="text-danger m-0">
                                                            {errors.description?.message}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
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
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            reset();
                                                            setBranchId("");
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
                            <h4 className="card-title col-lg-8">Supplier Type List</h4>
                            <div className="col-lg-4 d-flex gap-2 justify-content-end">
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
                            <SupplierTypeTable
                                allBranch={allBranch}
                                allBranchLoading={allBranchLoading}
                                page={page}
                                setPage={setPage}
                                size={size}
                                setSize={setSize}
                                branchUpdateHandler={branchUpdateHandler}
                                refetch={refetch}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
};

export default SupplierTypes;
