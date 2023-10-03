import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import useUrlPagination from "../../../hooks/useUrlPagination";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import PackageTagTables from "./PackageTagTables";
import mutationToaster from "../../../utils/mutationToaster";
import tourBackEnd from "../../tour-api/tourAxiosInstance";

export const PackageTag = () => {
  const [packageTagId, setPackageTagId] = useState("");
  const [isActive,setIsActive] = useState(true)
  const [showTagList,setShowTagList] = useState(false)
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();


  //getting all package tag data
  const {
    isLoading: allPackageTagLoading,
    data: allPackageTag = {},
    refetch,
  } = useQuery(
    [
      `http://localhost:8089/api/v1/packageTags?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  // package tag create mutation
  const { mutate: packageTagCreateMutate, isLoading: packageTagCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(tourBackEnd.post("http://localhost:8089/api/v1/packageTags", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // package tag update mutation
  const { mutate: packageTagUpdateMutate, isLoading: packageTagUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          tourBackEnd.put("http://localhost:8089/api/v1/packageTags/updatePackageTag", payload),
        ),
      {
        onSuccess: () => {
          refetch();
          reset();
          setPackageTagId("");
        },
      },
    );

  const packageTagSchema = yup
    .object({
      tagName: yup
        .string()
        .trim()
        .required("Package tag name is required")
        .max(20,"Tag name shouldn't be larger than 20 characters"),
      tagDescription: yup
        .string()
        .trim()
        .nullable()
        .max(255, "Description should be less than 255 characters"),
      colorCode: yup
        .string()
        .trim()
        .required("Color code is required"),
    })
    .required();

  // Module submit form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(packageTagSchema),
  });


  const onSubmit = (data) => {
    if (packageTagId){
      packageTagUpdateMutate({
        id:packageTagId,
        ...data
      })
    } else {
      packageTagCreateMutate(data)
    }
  };

  // package tag update handler
  const packageTagUpdateHandler = (data) => {
    clearErrors();
    setPackageTagId(data?.id);
    setFormValues(data);
  };

  const setFormValues = (data) => {
    setValue("tagName", data?.tagName);
    setValue("tagDescription", data?.tagDescription);
    setValue("colorCode", data?.colorCode);
    setValue("isNextTripTag", data?.isNextTripTag);
    setValue("isApplicableForHajjUmrah", data?.isApplicableForHajjUmrah);
    setIsActive(data?.isActive);
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu={showTagList ? `Package Tag List`: `Create Package Tag`}
        motherMenu="Configuration"
        pageContent={showTagList ? `Package Tag List`: `Create Package Tag`}
      />

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ backgroundColor: "#362465", marginRight: "5px" }}
          className="btn btn-success mb-3"
          onClick={() => {
            setShowTagList(!showTagList);
          }}
        >
          {showTagList ? "Add Package Tag" : "Back To List"}
        </button>
      </div>

      <div className="row">
        {
          showTagList ? (
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header d-flex justify-content-between gap-2">
                  <h4 className="card-title">Package Tag List</h4>
                  <TableSearchBar />
                </div>

                <div className="card-body">
                  <PackageTagTables
                    allPackageTag={allPackageTag}
                    allPackageTagLoading={allPackageTagLoading}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    packageTagUpdateHandler={packageTagUpdateHandler}
                    refetch={refetch}
                    reset={reset}
                    packageTagId={packageTagId}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">
                    {packageTagId ? "Update" : "Create"} Package Tag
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
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-tagName"
                            >
                              Tag Name
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-6">
                              <input
                                type="text"
                                className="form-control"
                                id="val-tagName"
                                placeholder="Enter Tag name"
                                {...register("tagName")}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.tagName?.message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-tagDescription"
                            >
                              Tag Description
                            </label>
                            <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control"
                            id="val-tagDescription"
                            rows="4"
                            placeholder="Message"
                            {...register("tagDescription")}
                          ></textarea>
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.tagDescription?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-colorCode"
                            >
                              Tag Color Code
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-1">
                              <input
                                type="color"
                                className="form-control"
                                id="val-colorCode"
                                {...register("colorCode")}
                              />
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.colorCode?.message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="form-group mb-3 row align-items-center">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-isNextTripTag"
                            >
                              Next Trip
                            </label>
                            <div className="col-lg-6">
                              <div className="form-check form-switch">
                                <input
                                  id="val-isNextTripTag"
                                  className="form-check-input"
                                  role="switch"
                                  type="checkbox"
                                  {...register("isNextTripTag")}
                                />
                                <label
                                  htmlFor="val-isNextTripTag"
                                  className="form-check-label"
                                >
                                  Yes
                                </label>
                              </div>
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.isNextTripTag?.message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="form-group mb-3 row align-items-center">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-hajjUmrah"
                            >
                              Applicable For Hajj and Umrah
                            </label>
                            <div className="col-lg-6">
                              <div className="form-check form-switch">
                                <input
                                  id="val-hajjUmrah"
                                  className="form-check-input"
                                  role="switch"
                                  type="checkbox"
                                  {...register("isApplicableForHajjUmrah")}
                                />
                                <label
                                  htmlFor="val-hajjUmrah"
                                  className="form-check-label"
                                >
                                  Yes
                                </label>
                              </div>
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.isApplicableForHajjUmrah?.message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="form-group mb-3 row align-items-center">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-isActive"
                            >
                              Status
                            </label>
                            <div className="col-lg-6">
                              <div className="form-check form-switch">
                                <input
                                  id="val-isActive"
                                  className="form-check-input"
                                  role="switch"
                                  type="checkbox"
                                  checked={isActive}
                                  onClick={() => setIsActive(isActive => !isActive)}
                                  {...register("isActive")}
                                />
                                <label
                                  htmlFor="val-isActive"
                                  className="form-check-label"
                                >
                                  Active
                                </label>
                              </div>
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors.isActive?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="form-group mb-3 row gap-4 mt-2">
                          <div className="col-lg-8 ms-auto d-flex gap-2">
                            {!packageTagId ? (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={packageTagCreateLoading}
                              >
                                {packageTagCreateLoading ? `Saving...` : "Save"}
                              </button>
                            ) : (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={packageTagUpdateLoading}
                              >
                                {packageTagUpdateLoading ? "Updating..." : "Update"}
                              </button>
                            )}
                            {packageTagId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues("");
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
                                setPackageTagId("");
                              }}
                              className="btn btn-danger"
                            >
                              {packageTagId ? "Cancel" : "Reset"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )
        }

      </div>
    </Fragment>
  );
};
