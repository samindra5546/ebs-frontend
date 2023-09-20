import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";

function SinglePointOfInterest({
  register,
  errors,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  image = [],
}) {
  //

  const dummyPosition = [
    {
      id: 1,
      code: "position_1",
      name: "gallery",
    },
    {
      id: 2,
      code: "position_2",
      name: "package banner",
    },
    {
      id: 3,
      code: "position_3",
      name: "search cover",
    },
  ];

  //
  return (
    // <tr key={index}>
    //   <td>
    //     <ImageDropzone
    //       control={control}
    //       lenghtInfo={"(Width: 240px X Height: 88px)"}
    //       aspectRatioInfo={"350/150"}
    //       // widthInfo={"350px"}
    //       registerName={`image.${index}.image`}
    //     />
    //   </td>
    //   <td>
    //     <Controller
    //       control={control}
    //       name={`image.${index}.title`}
    //       render={({ field, fieldState: { error } }) => (
    //         <input
    //           {...field}
    //           type="text"
    //           className="form-control"
    //           placeholder="Enter Title"
    //         />
    //       )}
    //     />
    //   </td>
    //   <td>
    //     <Controller
    //       control={control}
    //       name={`image.${index}.imagePosition`}
    //       render={({ field, fieldState: { error } }) => (
    //         <>
    //           <select
    //             className={`form-select ${
    //               error?.message ? "border-danger" : ""
    //             }`}
    //             id="imagePosition-id"
    //             name="imagePosition"
    //             {...field}
    //           >
    //             <option value={""} hidden>
    //               Select one
    //             </option>
    //             {dummyPosition?.map(({ name = "", id = "" }) => (
    //               <option value={id} key={id}>
    //                 {name}
    //               </option>
    //             ))}
    //           </select>
    //         </>
    //       )}
    //     />
    //   </td>
    //   <td className="text-center">
    //     <button
    //       className="btn btn-danger"
    //       disabled={disableDelete}
    //       onClick={() => remove(index)}
    //     >
    //       <i className="fa fa-trash"></i>
    //     </button>
    //   </td>
    // </tr>
    <div className="card-body">
      <div className="row">
        <div className="col-xl-4">
          <div className="form-group mb-3 row">
            <label htmlFor="locationName" className="col-lg-4 col-form-label">
              Point of Interest Title
              <span className="text-danger ps-1">*</span>
            </label>
            <div className="col-lg-6">
              <input
                type="text"
                className="form-control"
                placeholder="Enter POI name"
                {...register("poiTitle")}
              />
              {/* {errors && (
              <p className="text-danger m-0">{errors?.locationName?.message}</p>
            )} */}
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="latitude">
              Point Of Interest Name
            </label>
            <div className="col-lg-6">
              <input
                type="text"
                className="form-control"
                placeholder="Enter Name"
                {...register("poiName")}
              />
              {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="mapLink">
              Location Map Link
            </label>
            <div className="col-lg-6">
              <textarea
                className="form-txtarea form-control"
                rows="2"
                placeholder="Enter Your Google Map Link"
                {...register("mapLink")}
              ></textarea>
              {errors && <p className="text-danger m-0">{}</p>}
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="mapLink">
              Point Of Interest Description
            </label>
            <div className="col-lg-6">
              <textarea
                className="form-txtarea form-control"
                rows="2"
                placeholder="Enter Your Description"
                {...register("mapLink")}
              ></textarea>
              {errors && <p className="text-danger m-0">{}</p>}
            </div>
          </div>
        </div>

        <div className="col-xl-2">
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
  );
}

export default SinglePointOfInterest;
