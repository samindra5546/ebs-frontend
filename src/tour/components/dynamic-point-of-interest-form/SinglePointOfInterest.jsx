import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";
import ImageTable from "../dynamic-image-table/imageTable.component";

function SinglePointOfInterest({
  register,
  errors,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  imageList,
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
    <div className="container px-5">
      <div className="card shadow-lg">
        <div className="card-body">
          <div className="row px-2">
            <div className="col-xl-12 offset-xl-11 offset-sm-11">
              <button
                className="btn btn-danger"
                disabled={disableDelete}
                onClick={() => remove(index)}
              >
                <i className="fa fa-trash"></i>
              </button>
            </div>
            <div className="col-xl-5">
              <div className="form-group mb-5 row">
                <label className="col-lg-5 col-form-label" htmlFor="latitude">
                  Point Of Interest Name
                </label>
                <div className="col-lg-6">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Name"
                    {...register(`pointsOfInterests.${index}.name`)}
                  />
                  {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
                </div>
              </div>
            </div>
            <div className="col-xl-5">
              <div className="form-group mb-3 row">
                <label className="col-lg-6 col-form-label" htmlFor="latitude">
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

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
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
                      {...register("isActive")}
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

            <div className="col-xl-12">
              <div className="form-group mb-3 row">
                <ImageTable
                  index={index}
                  errors={errors}
                  setValue={setValue}
                  watch={watch}
                  control={control}
                  imageList={imageList}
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
