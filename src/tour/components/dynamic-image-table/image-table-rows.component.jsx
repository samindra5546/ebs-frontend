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
  parentIndex,
  image = [],
}) {
  const [imageIndex, setImageIndex] = useState(0);

  return (
    <tr key={index}>
      <td>
        <TourImageDropzone
          index={index}
          parentIndex={parentIndex}
          control={control}
          lenghtInfo={"(Width: 240px X Height: 88px)"}
          aspectRatioInfo={"350/150"}
          // widthInfo={"350px"}
          registerName={`imageList.${parentIndex}.${index}.file`}
          setValue={setValue}
          acceptType={{
            "image/jpeg": [],
            "image/png": [],
            "image/webp": [],
            "image/svg": [".svg"],
          }}
        />
      </td>

      <td>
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
      </td>
      <td className="text-center">
        <button
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() => remove(index)}
        >
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>

    //
  );
}

export default ImageTableRows;
