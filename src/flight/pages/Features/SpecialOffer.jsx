import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as yup from "yup";
import ImageDropzone from "../../components/Common/ImageDropzone";
import TableSearchBar from "../../components/Common/TableComponents/TableSearchBar";
import HotDealsTable from "../../components/Features/HotDeals/HotDealsTable";
import PageTitle from "../../components/SharedLayouts/PageTitle";
import { useConfigurationContext } from "../../context/ConfigurationProvider";
import { imageDimensionChecker } from "../../helpers/utilities";
import useFlightCreate from "../../hooks/useFlightCreate";
import useFlightUpdate from "../../hooks/useFlightUpdate";
import useUrlPagination from "../../hooks/useUrlPagination";

const SpecialOffers = () => {
  const [specialOffersId, setSpecialOffersId] = useState("");
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const SpecialOfferImageWidth = ImageConfiguration?.SpecialOfferImageWidth;
  const SpecialOfferImageHeight = ImageConfiguration?.SpecialOfferImageHeight;

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [singleSpecialOffers, setSpecialOffers] = useState("");

  const {
    isLoading: allSpecialOffersLoading,
    refetch,
    data: allSpecialOffers,
  } = useQuery(
    [
      `/api/SpecialOffers/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  //getting plaform types
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      },
    },
  );

  //Special Offers create schema
  let platformTypesData = platformTypes?.map((item = {}) => `${item?.id}`);
  const specialoffers_create_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Special Offers name is required")
        .max(200, "Special Offers name should be less than 200 characters"),
      description: yup.string().trim().required("Description is required"),
      platformTypeId: yup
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
          `Image should be width ${SpecialOfferImageWidth}px and height ${SpecialOfferImageHeight}px`,
          async (value) =>
            await imageDimensionChecker(
              SpecialOfferImageWidth,
              SpecialOfferImageHeight,
              value,
            ),
        )
        .required("Image is required"),
    })
    .required();
  const specialoffers_update_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required("Special Offers name is required")
        .max(200, "Special Offers name should be less than 200 characters"),
      description: yup.string().trim().required("Description is required"),
      platformTypeId: yup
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
              "Image should be width 662px and height 200px",
              async (value) => await imageDimensionChecker(662, 200, value),
            )
            .required("Image is required");
        } else {
          return yup.string().notRequired();
        }
      }),
    })
    .required();

  // special offers create mutation
  const { mutate: specialOffersAddMutate, isLoading: specialOffersLoading } =
    useFlightCreate({
      endpoint: "/api/SpecialOffers/Add",
      onSuccess: () => {
        reset();
        refetch();
      },
    });

  // special offers update mutation
  const { mutate: specialOffersUpdateMutate } = useFlightUpdate({
    endpoint: "/api/SpecialOffers/Update",
    onSuccess: () => {
      refetch();
      reset();
      setSpecialOffersId("");
      setSpecialOffers("");
    },
  });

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
      specialOffersId
        ? specialoffers_update_schema
        : specialoffers_create_schema,
    ),
  });

  const onSubmit = (data) => {
    if (singleSpecialOffers?.id) {
      specialOffersUpdateMutate({
        ...singleSpecialOffers,
        ...data,
      });
    } else {
      specialOffersAddMutate(data);
    }
  };
  // special offers update handler
  const specialOffersUpdateHandler = (data) => {
    setSpecialOffers(data);
    setSpecialOffersId(data?.id);
    clearErrors();
    setValue("name", data.name);
    setValue("description", data.description);
    setValue("webUrl", data.webUrl);
    setValue("imageUrl", data.imageUrl);
    setValue("platformTypeId", `${data.platformTypeId}`);
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const singleUpdate = (data) => {
    specialOffersUpdateHandler(data);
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
                {specialOffersId ? "Update" : "Add"} Special Offers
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
                          Special Offers Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-company-name"
                            name="val-company-name"
                            placeholder="Enter hot deals name"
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
                            defaultValue={singleSpecialOffers.platformTypeId}
                            {...register("platformTypeId")}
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
                              {errors.platformTypeId?.message}
                            </p>
                          )}
                        </div>
                      </div>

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
                          htmlFor="isActive"
                        >
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                              {...register("isActive")}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isActive"
                            >
                              Active
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!specialOffersId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={specialOffersLoading}
                            >
                              {specialOffersLoading ? `Saving...` : "Save"}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          {specialOffersId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleUpdate(singleSpecialOffers);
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
                              setSpecialOffersId("");
                            }}
                            className="btn btn-danger"
                          >
                            {specialOffersId ? "Cancel" : "Reset"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Width: ${SpecialOfferImageWidth}px X Height: ${SpecialOfferImageHeight}px)`}
                            aspectRatioInfo={
                              SpecialOfferImageWidth / SpecialOfferImageHeight
                            }
                            registerName={"image"}
                          />
                          {singleSpecialOffers?.imageUrl && (
                            <a
                              href={singleSpecialOffers?.imageUrl}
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
              <HotDealsTable
                data={allSpecialOffers}
                dataLoading={allSpecialOffersLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                updateHandler={specialOffersUpdateHandler}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialOffers;
