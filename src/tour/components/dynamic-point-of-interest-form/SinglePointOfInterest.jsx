import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";
import ImageTable from "../dynamic-image-table/imageTable.component";
import { FaTrashAlt } from "react-icons/fa";

function SinglePointOfInterest({
  addPoi,
  register,
  errors,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  pointsOfInterests = [],
  pointsOfInterestContents,
}) {
  //

  //
  return (
    <div className="container px-5" style={{ position: "relative" }}>
      <div style={{ position: "absolute", zIndex: 1, right: 30, top: -10 }}>
        <div>
          <button
            className="btn btn-danger-rounded shadow"
            onClick={() => remove(index)}
          >
            <FaTrashAlt />
          </button>
        </div>
      </div>
      <div className="card shadow-md border border-primary">
        <div className="card-body">
          <div className="row px-2">
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-5 row">
                  <label className="col-lg-6 col-form-label" htmlFor="latitude">
                    Point Of Interest Name
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Name"
                      {...register(`pointsOfInterests.${index}.poiName`)}
                    />
                    {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-5 row">
                  <label
                    className="col-lg-6 col-form-label"
                    htmlFor="description"
                  >
                    Point Of Interest Description
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Name"
                      {...register(`pointsOfInterests.${index}.description`)}
                    />
                    {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-5 row">
                  <label
                    className="col-lg-6 col-form-label"
                    htmlFor="description"
                  >
                    Video Link
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Name"
                      {...register(`pointsOfInterests.${index}.description`)}
                    />
                    {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
                  </div>
                </div>
              </div>
            </div>
            

            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-6 col-form-label"
                    htmlFor="val-isActive"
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
                        {...register(`pointsOfInterests.${index}.isActive`)}
                      />
                      <label htmlFor="isActive" className="form-check-label">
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

            <div className="col-xl-12">
              <div className="form-group mb-3 row">
                <ImageTable
                  register={register}
                  index={index}
                  errors={errors}
                  setValue={setValue}
                  watch={watch}
                  control={control}
                  pointsOfInterestContents={pointsOfInterestContents}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SinglePointOfInterest;
