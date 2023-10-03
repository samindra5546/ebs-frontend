import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import PackageTourImageDropzone from "./PackageTourImageDropzone";
//import { v4 as uuid } from "uuid";

function PackageImageTableRows({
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
        <PackageTourImageDropzone
          index={index}
          parentIndex={parentIndex}
          control={control}
          lenghtInfo={"(Width: 240px X Height: 88px)"}
          aspectRatioInfo={"350/150"}
          // widthInfo={"350px"}
          registerName={`imageList.${parentIndex}.${index}.file`}
          setValue={setValue}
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
      <td>
        <input type="text" className="form-control" />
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

    // <h1>fcvdfvdf</h1>
  );
}

export default PackageImageTableRows;
