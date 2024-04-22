import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardTitle } from '../../../shared/components/card/CardTitle';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import ImageTableRows from './image-table-rows.component';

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

  const { rollbackPageByRecords } = useUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useGetQuery(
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
      <div className="card-header mb-2">
        <AppCardTitle text="Upload Image" isRequired />
      </div>

      <div className="px-3 mb-2">
        {fields?.map((item, index, arr) => {
          return (
            <ImageTableRows
              allImagePosition={allImagePosition}
              disableDelete={arr.length === 1}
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
          {fields?.length > 0 ? '+ Add More' : '+ Add Image'}
        </button>
      </div>
    </div>
  );
}

export default ImageTable;

