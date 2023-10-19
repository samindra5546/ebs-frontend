import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import useUrlPagination from '../../../hooks/useUrlPagination';
import LocationImageTableRows from "./LocationImageTableRows";

const LocationImageTable = ({ control, watch, setValue, index, register }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `locationContents`,
  });

  const { rollbackPageByRecords } = useUrlPagination();

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch,
  } = useTourQuery(
    [`/locations/position/dropDown`],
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
        <h4 className="card-title pb-3">Upload Image</h4>
      </div>

      <div>
        {fields?.map((item, index, arr) => {
          return (
            <LocationImageTableRows
              allImagePosition={allImagePosition}
              disableDelete={false}
              key={item?.id}
              index={index}
              register={register}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              image={null}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{ background: '#EAE0FF' }}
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

export default LocationImageTable;
