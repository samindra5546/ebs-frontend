import React, { Fragment, useRef, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import PageTitle from "../../SharedLayouts/PageTitle";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import { useForm } from "react-hook-form";
import DefaultMarkupTable from "./DefaultMarkupTable";

const DefaultMarkup = () => {
  const [markUpId, setMarkUpId] = useState("");
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [userName, setUserName] = useState("");
  const [singleMarkUp, setSingleMarkUp] = useState({});
  const [allMarkUp, setAllMarkUp] = useState([]);
  const [markUpName, setMarkUpName] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [allSuppliers, setAllSuppliers] = useState([]);

  //getting suppliers
  const {
    isLoading: allSuppliersLoading,
    data: { data: suppliers = [] } = {},
  } = useQuery([`/api/Suppliers/DropdownForSupplers`], {
    cacheTime: 0,
    onSuccess: (res = []) => {
      if (!res.isSuccess) {
        setAllSuppliers(res);
      } else {
        toast.error(res.message);
      }
    },
    onError: (error) => {
      console.log(error);
      //   toast.error("Unexpected Error");
    },
  });

  //getting all dfault mark up data
  const { isLoading: allDefaultMarkUpLoading, refetch } = useQuery(
    [
      `/api/DefaultMarkup/GetAll?MarkUpName=${markUpName}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      cacheTime: 0,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setAllMarkUp(res);
        } else {
          setMarkUpName("");
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      },
    }
  );

  //deault markup create validation schema
  let suppliersData = suppliers?.map((item = {}) => `${item?.id}`);
  const markup_create_schema = yup
    .object({
      markUpType: yup.string().required("Markup Type is required"),
      markUpAmount: yup.string().required("Mark Up amount is required"),
      discountType: yup.string().required("Discount Type is required"),
      discountAmount: yup.string().required("Discount amount is required"),
      supplierId: yup
        .mixed()
        .oneOf(suppliersData ?? [], "Choose a Role")
        .required(),
    })
    .required();

  // markup create mutation
  const { mutate: defaultMarkUpAddMutate, isLoading: defaultMarkUpAddLoading } =
    useMutation(
      (payload) => globalAxiosInstance.post("/api/DefaultMarkUp/Add", payload),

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

  // mark up update mutation
  const {
    mutate: defaultMarkUpUpdateMutate,
    isLoading: defaultMarkUpUpdateLoading,
  } = useMutation(
    (payload) => globalAxiosInstance.put("/api/DefaultMarkup/Update", payload),

    {
      onSuccess: (response) => {
        if (response.data.isSuccess) {
          notifySuccess(response.data.message);
          refetch();
          reset();
          setSupplierId("");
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

  // markup update handler
  const defaultMarkUpUpdateHandler = (id) => {
    reset();
    setMarkUpId(id);
  };

  // submit mark up form
  const onSubmit = (data) => {
    console.log(data);
    if (markUpId) {
      defaultMarkUpUpdateMutate({
        id: markUpId,
        markUpType: data.markUpType,
        markUpAmount: data.markUpAmount,
        discountType: data.discountType,
        discountAmount: data.discountAmount,
      });
    } else {
      defaultMarkUpAddMutate(data);
    }
  };

  // get single mark up data
  const { isLoading: singleUserLoading } = useQuery(
    [`/api/User/Get?UserId=${markUpId}`, markUpId],

    {
      enabled: !!markUpId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue("supplierName", res.data.supplierName);
          setValue("markUpType", res.data.markUpType);
          setValue("markUpValue", `${res.data.markUpValue}`);
          setValue("discountType", res.data.discountType);
          setValue("discountValue", `${res.data.discountValue}`);
          setSingleMarkUp(res.data);
          setFocus("supplierName");
          window.scrollTo({
            behavior: "smooth",
            top: inputFormRef.current?.offsetTop,
          });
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

  // markup submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(markup_create_schema),
  });

  //search handler
  const searchHandler = () => {
    setUserName(searchRef.current.value);
  };
  return (
    <Fragment>
      <PageTitle
        activeMenu="Default Markup"
        motherMenu="Default Markup"
        pageContent="Default Markup"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {markUpId ? "Update" : "Add"} Default Markup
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
                          htmlFor="val-supplierId"
                        >
                          Supplier Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-supplierId"
                            name="val-supplierId"
                            defaultValue={""}
                            {...register("supplierId")}
                          >
                            <option value={""} hidden>
                              Please Select Supplier
                            </option>
                            {allSuppliers?.map(({ name, id }) => (
                              <option
                                value={id}
                                key={id}
                                selected={singleMarkUp.supplierId === id}
                              >
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Markup Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-markUpType"
                            name="val-markUpType"
                            defaultValue={""}
                            {...register("markUpType")}
                          >
                            <option value={""} hidden>
                              Please Select Markup Type
                            </option>

                            <option value={"F"}>Fixed</option>
                            <option value={"P"}>Percentage</option>
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.markUpType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Markup Amount
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="text"
                            className="form-control"
                            id="val-markUpAmount"
                            name="val-markUpAmount"
                            placeholder="Enter markup amount"
                            {...register("markUpAmount")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.markUpAmount?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountType"
                        >
                          Discount Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-discountType"
                            name="val-discountType"
                            defaultValue={""}
                            {...register("discountType")}
                          >
                            <option value={""} hidden>
                              Please Select Discount Type
                            </option>

                            <option value={"F"}>Fixed</option>
                            <option value={"P"}>Percentage</option>
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-markUpType"
                        >
                          Discount Amount
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-discountAmount"
                            name="val-discountAmount"
                            placeholder="Enter discount amount"
                            {...register("discountAmount")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.discountAmount?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!markUpId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={defaultMarkUpAddLoading}
                            >
                              {defaultMarkUpAddLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={defaultMarkUpUpdateLoading}
                            >
                              {defaultMarkUpUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setMarkUpId("");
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
              <h4 className="card-title">Default Markup List</h4>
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
              <DefaultMarkupTable
                allMarkUp={allMarkUp}
                allDefaultMarkUpLoading={allDefaultMarkUpLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                userUpdateHandler={defaultMarkUpUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DefaultMarkup;
