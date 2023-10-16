import React from "react";
import ImageTableRows from "./image-table-rows.component";
import { Table } from "react-bootstrap";
import { useFieldArray } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../hooks/useUrlPagination";
import { useTourQuery } from "../../tour-api/tourQueryClient";

function ImageTable({
  control,
  watch,
  setValue,
  pointsOfInterestContents = [],
  index: parentIndex,
  register,
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `pointsOfInterests.${parentIndex}.pointsOfInterestContents`,
  });

  const { rollbackPageByRecords } = useUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch,
  } = useTourQuery("image-positions",
    `/locations/position/dropDown`,

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  return (
    <div>
      <div className="card-header p-0">
        <h4 className="card-title ">Upload Image</h4>
      </div>

      <div>
        {fields?.map((item, index, arr) => {
          return (
            <ImageTableRows
              allImagePosition={allImagePosition}
              disableDelete={false}
              parentIndex={parentIndex}
              key={item?.id}
              index={index}
              register={register}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              image={pointsOfInterestContents}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ background: "#EAE0FF" }}
          className="btn"
          onClick={() => {
            append({});
          }}
        >
          + Add Image
        </button>
      </div>
    </div>
  );
}

export default ImageTable;
