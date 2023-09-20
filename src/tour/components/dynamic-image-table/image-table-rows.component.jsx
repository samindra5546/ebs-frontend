import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import ImageDropzone from "../../../admin/Components/Common/ImageDropzone";

function ImageTableRows({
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
      <tr key={index}>
        <td>
          <ImageDropzone
            control={control}
            lenghtInfo={"(Width: 240px X Height: 88px)"}
            aspectRatioInfo={"350/150"}
            // widthInfo={"350px"}
            registerName={`image.${index}.image`}
          />
        </td>
        <td>
          <Controller
            control={control}
            name={`image.${index}.title`}
            render={({ field, fieldState: { error } }) => (
              <input
                {...field}
                type="text"
                className="form-control"
                placeholder="Enter Title"
              />
            )}
          />
        </td>
        <td>
          <Controller
            control={control}
            name={`image.${index}.imagePosition`}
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
                  {dummyPosition?.map(({ name = "", id = "" }) => (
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
    

    // <h1>fcvdfvdf</h1>
  );
}

export default ImageTableRows;
