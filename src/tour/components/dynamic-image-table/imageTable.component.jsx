import React from 'react';
import ImageTableRows from './image-table-rows.component';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import { useTourPost, useTourPut, useTourQuery } from '../../tour-api/tourQueryClient';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';

function ImageTable({
  errors,
  setError,
  clearErrors,
  control,
  watch,
  setValue,
  getValues,
  pointsOfInterestContents = [],
  index: parentIndex,
  register
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `pointsOfInterests.${parentIndex}.pointsOfInterestContents`
  });

  const { rollbackPageByRecords } = useTourUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useTourQuery(
    [`/locations/position/dropDown`],
    `/locations/position/dropDown`,

    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  return (
    <div>
      <div className="card-header  mb-2">
        <h4 className="card-title ">
          Upload Image <span className="text-danger">*</span>
        </h4>
      </div>

      <div className="px-3 mb-2">
        {fields?.map((item, index, arr) => {
          return (
            <ImageTableRows
              allImagePosition={allImagePosition}
              disableDelete={false}
              parentIndex={parentIndex}
              key={item?.id}
              errors={errors}
              setError={setError}
              clearErrors={clearErrors}
              index={index}
              register={register}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              getValues={getValues}
              image={pointsOfInterestContents}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ background: '#EAE0FF' }}
          className="btn "
          onClick={() => {
            append({});
          }}>
          + Add Image
        </button>
      </div>
    </div>
  );
}

export default ImageTable;
