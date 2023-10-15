import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import useUrlPagination from "../../hooks/useUrlPagination";
import useFlightCreate from "../../hooks/useFlightCreate";
import useFlightUpdate from "../../hooks/useFlightUpdate";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import TableSearchBar from "../../components/Common/TableComponents/TableSearchBar";
import ImageDropzone from "../../components/Common/ImageDropzone";
import { imageDimensionChecker } from "../../helpers/utilities";
import SpecialOfferTable from "../../components/Features/SpecialOffers/SpecialOfferTable";

const SpecialOffer = () => {
  const [SpecialOfferId, setSpecialOfferId] = useState("");
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSpecialOffer, setSpecialOffer] = useState("");

  const {
    isLoading: allSpecialOfferLoading,
    refetch,
    data: allSpecialOffer,
  } = useQuery(
    [
      `/api/SpecialOffer/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting b2c service code
  const { data: { data: serviceCodes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],
    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    },
  );

  //getting plaform types
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    },
  );

  //Special Offers create schema
  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);
  let serviceCodesData = serviceCodes?.map((item = {}) => `${item?.id}`);
  const SpecialOffer_create_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Special Offers name is required")
        .max(200, "Special Offers name should be less than 200 characters"),
      description: yup.string().trim().required("Description is required"),
      code: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], "Choose a service code")
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], "Choose a platform type")
        .required(),
      webUrl: yup
        .string()
        .url("Enter a valid web url")
        .required("Web url required"),
      image: yup
        .mixed()
        .test("fileSize", "Maximum file size 3MB", (value) => {
          return value?.size <= 3000000;
        })
        .test(
          "fileDimension",
          "Image should be width 622px and height 200px",
          async (value) => await imageDimensionChecker(622, 200, value),
        )
        .required("Image is required"),
    })
    .required();
  const SpecialOffer_update_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Special Offers name is required")
        .max(200, "Special Offers name should be less than 200 characters"),
      description: yup.string().trim().required("Description is required"),
      code: yup
        .mixed()
        .oneOf(serviceCodesData ?? [], "Choose a service code")
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypesData ?? [], "Choose a platform type")
        .required(),
      webUrl: yup
        .string()
        .url("Enter a valid web url")
        .required("Web url required"),
      image: yup.lazy((value) => {
        if (typeof value === "object") {
          return yup
            .mixed()
            .test("fileSize", "Maximum file size 3MB", (value) => {
              return value?.size <= 3000000;
            })
            .test(
              "fileDimension",
              "Image should be width 622px and height 200px",
              async (value) => await imageDimensionChecker(622, 200, value),
            )
            .required("Image is required");
        } else {
          return yup.string().notRequired();
        }
      }),
    })
    .required();

  // special offers create mutation
  const { mutate: specialOfferAddMutate, isLoading: SpecialOfferLoading } =
    useFlightCreate({
      endpoint: "/api/SpecialOffer/Add",
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      },
    });

  // special offers update mutation
  const { mutate: specialOfferUpdateMutate } = useFlightUpdate({
    endpoint: "/api/SpecialOffer/Update",
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setSpecialOfferId("");
      setSpecialOffer("");
    },
  });

  //getting Single Data
  const { refetch: specialOffersSingleRefetch } = useQuery(
    [`/api/SpecialOffer/Get/${SpecialOfferId}`],
    {
      enabled: !!SpecialOfferId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        specialOfferUpdateHandler(data);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
      },
    },
  );

  // special offers submit form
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
    resolver: yupResolver(
      SpecialOfferId ? SpecialOffer_update_schema : SpecialOffer_create_schema,
    ),
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("webUrl", data.webUrl);
    formData.append("platformType", `${data.platformType}`);
    formData.append("code", `${data.code}`);
    formData.append("isTrending", data.isTrending);

    if (typeof data.image === "object") {
      formData.append("image", data.image);
    } else {
      formData.append("image", null);
    }

    if (SpecialOfferId) {
      formData.append("id", SpecialOfferId);
      specialOfferUpdateMutate(formData);
    } else {
      specialOfferAddMutate(formData);
    }
  };
  // special offers update handler
  const specialOfferUpdateHandler = (data) => {
    setSpecialOffer(data);
    setSpecialOfferId(data?.id);
    clearErrors();
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("webUrl", data.webUrl);
    setValue("image", data.imageUrl);
    setValue("platformType", `${data.platformType}`);
    setValue("code", `${data.code}`);
    setValue("isTrending", data.isTrending);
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
        activeMenu="Special Offers"
        motherMenu="Features"
        pageContent="Special Offers"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {SpecialOfferId ? "Update" : "Add"} Special Offers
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
                          Special Offer Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-company-name"
                            name="val-company-name"
                            placeholder="Enter special offers name"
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
                          <span className="text-danger">&nbsp;*</span>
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

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-code"
                        >
                          Service Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-code"
                            name="val-code"
                            defaultValue={singleSpecialOffer.code}
                            {...register("code")}
                          >
                            <option value={""} hidden>
                              Please select service code
                            </option>
                            {serviceCodes?.map(({ name, id }) => (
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

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-organization-name"
                        >
                          Platform Types
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-platform"
                            name="val-platform"
                            defaultValue={singleSpecialOffer.platformType}
                            {...register("platformType")}
                          >
                            <option value={""} hidden>
                              Please select platform type
                            </option>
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

                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!SpecialOfferId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={SpecialOfferLoading}
                            >
                              {SpecialOfferLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          {SpecialOfferId && (
                            <button
                              type="button"
                              onClick={() => {
                                specialOffersSingleRefetch();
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
                              setSpecialOfferId("");
                            }}
                            className="btn btn-danger"
                          >
                            {SpecialOfferId ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-web-url"
                        >
                          Web URL
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="url"
                            className="form-control"
                            id="val-web-url"
                            name="val-web-url"
                            placeholder="Enter web URL"
                            {...register("webUrl")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.webUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isTrending"
                        >
                          Is Trending
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isTrending"
                              {...register("isTrending")}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 622px X Height: 200px)"}
                            aspectRatioInfo={"622/200"}
                            // widthInfo={"350px"}
                            registerName={"image"}
                          />
                          {singleSpecialOffer?.imageUrl && (
                            <a
                              href={singleSpecialOffer?.imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Click to view
                            </a>
                          )}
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
              <h4 className="card-title">Special Offers List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialOfferTable
                data={allSpecialOffer?.data}
                dataLoading={allSpecialOfferLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setSpecialOfferId={setSpecialOfferId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialOffer;

