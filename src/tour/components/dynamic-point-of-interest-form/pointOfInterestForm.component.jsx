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
  image = [],
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "image",
  });

  return (
    <>
      <div className="flex">
        <button
          type="button"
          className="btn btn-success "
          onClick={() => {
            append({});
          }}
        >
          + Add
        </button>
      </div>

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
            image={image}
            // paymentMethodTypeData={paymentMethodTypeData}
          />
        );
      })}
    </>
  );
}

export default PointsOfInterest;
