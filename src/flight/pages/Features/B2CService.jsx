import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import useFlightUpdate from "../../hooks/useFlightUpdate";
import useUrlPagination from "../../hooks/useUrlPagination";
import TableSearchBar from "../../components/Common/TableComponents/TableSearchBar";
import useFlightCreate from "../../hooks/useFlightCreate";
import ImageDropzone from "../../components/Common/ImageDropzone";
import B2CServiceTable from "../../components/Features/B2CService/B2CServiceTable";
import { imageDimensionChecker } from "../../helpers/utilities";

const B2CService = () => {
  const [b2cServiceId, setB2cServiceId] = useState("");
  const inputFormRef = useRef(null);

  // getting B2CService data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const {
    isLoading: allB2CServiceLoading,
    refetch: allB2CServiceRefetch,
    data: allB2CService = {},
  } = useQuery(
    [
      `/api/B2CService/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting dropdown data
  const { data: { data: b2cServiceCode = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    },
  );

  //getting dropdown data
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    },
  );
  //getting Single Data
  const {
    data: { data: b2cServiceSingleData = {} } = {},
    refetch: singleDataRefetch,
  } = useQuery(
    [`/api/B2CService/Get/${b2cServiceId}`],

    {
      enabled: !!b2cServiceId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        b2cServiceHandler(data);
      },
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    },
  );

  //create schema
  let b2cServiceCodeData = b2cServiceCode?.map((item = {}) => `${item?.id}`);
  let platformTypeData = platformTypes?.map((item = {}) => `${item?.id}`);

  const b2c_service_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("B2C service name is required")
        .max(200, "B2C service name should be less than 200 characters"),
      code: yup
        .mixed()
        .oneOf(b2cServiceCodeData ?? [], "Choose a service")
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypeData ?? [], "Choose a platform type")
        .required(),

      iconImage: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value, context) => {
          if (context.parent.id) {
            if (!value) {
              return true;
            }
          }
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          "Icon should be width 622px and height 200px",
          async (value, context) => {
            if (context.parent.id) {
              if (!value) {
                return true;
              }
            }
            return await imageDimensionChecker(622, 200, value);
          },
        )
        .test("isAdd", "Icon is required", async (value, context) => {
          if (!context.parent.id) {
            if (!value) {
              return false;
            }
          }
          return true;
        }),
      backgroundImage: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value, context) => {
          if (context.parent.id) {
            if (!value) {
              return true;
            }
          }
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          "Background image should be width 622px and height 200px",
          async (value, context) => {
            if (context.parent.id) {
              if (!value) {
                return true;
              }
            }
            return await imageDimensionChecker(622, 200, value);
          },
        )
        .test(
          "isAdd",
          "Background image is required",
          async (value, context) => {
            if (!context.parent.id) {
              if (!value) {
                return false;
              }
            }
            return true;
          },
        ),
    })
    .required();

  // ADD mutation
  const { mutate: b2cServiceAddMutate, isLoading: b2cServiceAddMutateLoading } =
    useFlightCreate({
      endpoint: "/api/B2CService/Add",
      isMultiPart: true,
      onSuccess: () => {
        allB2CServiceRefetch();
        reset();
      },
    });

  // PUT mutation
  const { mutate: b2cServiceUpdateMutate, isLoading: b2cServiceUpdateLoading } =
    useFlightUpdate({
      endpoint: "/api/B2CService/Update",
      onSuccess: () => {
        allB2CServiceRefetch();
        reset();
        setB2cServiceId("");
      },
    });

  // submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(b2c_service_schema),
  });

  const onSubmit = (data) => {
    if (b2cServiceId) {
      b2cServiceUpdateMutate(data);
    } else {
      b2cServiceAddMutate(data);
    }
  };
  // update handler
  const b2cServiceHandler = (data) => {
    setB2cServiceId(data?.id);
    clearErrors();
    setValue("id", data.id); //for update yup validation
    setValue("name", data.name);
    setValue("code", `${data.code}`);
    setValue("platformType", `${data.platformType}`);
    setValue("isFeatured", data.isFeatured);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="B2C Service"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {b2cServiceId ? "Update" : "Add"} B2C-Service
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
                          htmlFor="val-b2c-service-name"
                        >
                          Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-b2c-service-name"
                            name="val-b2c-service-name"
                            placeholder="Enter B2C service name"
                            {...register("name")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Service Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-code"
                        >
                          Service
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-code"
                            name="val-from-code"
                            // disabled={!!singleCurrencyCon?.id}
                            {...register("code")}
                          >
                            <option hidden>Please select service</option>
                            {b2cServiceCode?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* icon */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Icon
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 24px X Height: 24px)"}
                            aspectRatioInfo={1}
                            registerName={"iconImage"}
                          />
                          {b2cServiceSingleData?.iconUrl && b2cServiceCode && (
                            <a
                              href={b2cServiceSingleData?.iconUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* PlatformType  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-platformType"
                        >
                          Platform Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-platformType"
                            name="val-from-platformType"
                            {...register("platformType")}
                          >
                            <option hidden>Select Platform Type</option>
                            {platformTypes?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* isFeatured input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isFeatured"
                        >
                          Featured Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isFeatured"
                              {...register("isFeatured")}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isFeatured"
                            >
                              Yes
                            </label>
                          </div>
                        </div>
                      </div>
                      {/* background image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Background
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 40px X Height: 40px)"}
                            aspectRatioInfo={1}
                            registerName={"backgroundImage"}
                          />
                          {b2cServiceSingleData?.backgroundUrl &&
                            b2cServiceCode && (
                              <a
                                href={b2cServiceSingleData?.backgroundUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Click to view
                              </a>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action button  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!b2cServiceId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={b2cServiceAddMutateLoading}
                            >
                              {b2cServiceAddMutateLoading
                                ? `Saving...`
                                : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              {b2cServiceUpdateLoading
                                ? "Updating..."
                                : "Update"}
                            </button>
                          )}
                          {b2cServiceId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataRefetch();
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
                              setB2cServiceId("");
                            }}
                            className="btn btn-danger"
                          >
                            {b2cServiceId ? "Cancel" : "Reset"}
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
              <h4 className="card-title">B2C-Service List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <B2CServiceTable
                data={allB2CService?.data}
                dataLoading={allB2CServiceLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                setId={setB2cServiceId}
                refetch={allB2CServiceRefetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default B2CService;
