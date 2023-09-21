import React from "react";
// import ImageTableRows from "./image-table-rows.component";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";
import ImageTableRows from "../dynamic-image-table/image-table-rows.component";
import SinglePointOfInterest from "./SinglePointOfInterest";

function PointsOfInterest({
  register,
  errors,
  control,
  watch,
  setValue,
  pointsOfInterests,
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "pointsOfInterests",
  });

  //  imageList: [
  //    {
  //      image: {},
  //      imageTitle: "",
  //      imagePosition: "",
  //    },
  //  ];

  return (
    <>
      {fields?.map((item, index, arr) => {
        return (
          <SinglePointOfInterest
            register={register}
            errors={errors}
            disableDelete={arr?.length <= 1}
            key={item?.id}
            index={index}
            control={control}
            remove={remove}
            watch={watch}
            setValue={setValue}
            imageList={pointsOfInterests[index]?.imageList}
          />
        );
      })}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ backgroundColor: "#362465", marginRight: "5px" }}
          className="btn btn-success "
          onClick={() => {
            append({});
          }}
        >
          + Add Points Of Interest
        </button>
      </div>
    </>
  );
}

export default PointsOfInterest;
