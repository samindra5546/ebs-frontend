import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";
import TourImageDropzone from "./TourImageDropzone";

function ImageTableRows({
  allImagePosition,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  register,
  parentIndex,
  image = [],
}) {
  const [imageIndex, setImageIndex] = useState(0);

  return (
    <div key={index} className="card">
      <div className="row">
        <div className="form-group mb-5 col-lg-6">
          <label className="col-lg-12 col-form-label" htmlFor="">
            Select Image
          </label>
          <div className="col-lg-12">
            <TourImageDropzone
              index={index}
              parentIndex={parentIndex}
              control={control}
              lenghtInfo={"(Width: 240px X Height: 88px)"}
              aspectRatioInfo={"350/150"}
              //  widthInfo={"500px"}
              registerName={`imageList.${parentIndex}.${index}.file`}
              register={register}
              setValue={setValue}
              acceptType={{
                "image/jpeg": [],
                "image/png": [],
                "image/webp": [],
                "image/svg": [".svg"],
              }}
            />
          </div>
        </div>
        <div className="form-group mb-5 col-lg-6">
          <label className="col-lg-12 col-form-label" htmlFor="">
            Select Position
          </label>
          <div className="col-lg-12">
            <Controller
              control={control}
              name={`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`}
              render={({ field, fieldState: { error } }) => (
                <>
                  <select
                    className={`form-select ${
                      error?.message ? "border-danger" : ""
                    }`}
                    id="imagePosition-id"
                    name="imagePosition"
                    {...field}
                  >
                    <option value={""} hidden>
                      Select one
                    </option>
                    {allImagePosition?.map(({ name = "", id = "" }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </>
              )}
            />
          </div>
        </div>
        <div
          className="mb-3 d-flex justify-content-end"
        
        >
          <button
            className="btn btn-danger"
            disabled={disableDelete}
            onClick={() => remove(index)}
          >
            <i className="fa fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    //
  );
}

export default ImageTableRows;
