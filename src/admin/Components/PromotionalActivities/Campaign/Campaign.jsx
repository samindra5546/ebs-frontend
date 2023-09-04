import { yupResolver } from "@hookform/resolvers/yup";
import React, { useRef } from "react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import ImageDropzone from "../../Common/ImageDropzone";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import CampaignTable from "./CampaignTable";

//Airline create schema
const campaign_schema = yup
  .object({
    name: yup.string().trim().required("Name is required"),
    isActive: yup.boolean().required("Status is required"),
    order: yup.string().trim().required("Order is required"),
    action: yup.string().trim().required("Action URL is required"),
    image: yup
      .mixed()
      .required("Image is required")
      .test("fileSize", "The file is too large", (value) => {
        return value?.size <= 1000000;
      }),
  })
  .required();

const Campaign = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  // pagination state
  const { page, size, setPage, setSize } = useUrlPagination();

  // hook form
  const {
    register,
    handleSubmit,
    // setValue,
    // setFocus,
    // watch,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(campaign_schema),
    defaultValues: {
      image: undefined,
    },
  });

  const handleFormSubmit = (data) => {
    // console.log(data);
  };

  return (
    <div>
      <PageTitle
        activeMenu="Campaign"
        motherMenu="Promotional Activities"
        pageContent="Campaign"
      />
      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {/* {airlineId ? "Update" : "Add"} Airline */}
                Add Campaign
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(handleFormSubmit)}
                >
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name */}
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
                      {/* action url */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-action"
                        >
                          Action URL
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="url"
                            className="form-control"
                            id="val-action"
                            name="val-action"
                            placeholder="Enter Action URL"
                            {...register("action")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.action?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* order no */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-order"
                        >
                          Order
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-order"
                            name="val-order"
                            defaultValue={1}
                            placeholder="Enter Order no"
                            {...register("order")}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.order?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* supplier Status  */}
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
                              id="isActive"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              defaultChecked={true}
                              {...register("isActive")}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label"
                            >
                              Is Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* form actions */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {true ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              //   disabled={airlinePostLoading}
                            >
                              {/* {airlinePostLoading ? `Saving...` : "Save"} */}
                              save
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              //   disabled={airlineUpdateLoading}
                            >
                              {/* {airlineUpdateLoading ? "Updating..." : "Update"} */}
                              update
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                            }}
                            className="btn btn-danger"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Campaign Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-8">
                          <ImageDropzone
                            control={control}
                            lenghtInfo={"(Width: 250px X Height: 100px)"}
                            aspectRatioInfo={"350/150"}
                            // widthInfo={"350px"}
                            registerName={"image"}
                          />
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
              <h4 className="card-title">Campaign List</h4>
              <TableSearchBar
              // searchRef={searchRef}
              // searchParam={searchParam}
              // setSearchParam={setSearchParam}
              // setPage={setPage}
              />
            </div>
            <div className="card-body">
              <CampaignTable
                // allAirlines={allAirlines}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                // airlineUpdateHandler={airlineUpdateHandler}
                // allAirlinesLoading={allAirlinesLoading}
                // refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Campaign;
