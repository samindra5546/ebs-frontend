import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import LocationImageTableRows from "./LocationImageTableRows";

const LocationImageTable = ({
  control,
  watch,
  setValue,
  getValues,
  setError,
  errors,
  register,
  clearErrors
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `locationContents`,
  });

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch,
  } = useTourQuery(
    [`/locations/position/dropDown`],
    `/locations/position/dropDown`
  );

  return (
    <div className="mt-3">
      <div className="card-header p-0">
        <h4 className="card-title pb-3">Upload Location Image</h4>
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
              getValues={getValues}
              control={control}
              remove={remove}
              watch={watch}
              setValue={setValue}
              setError={setError}
              clearErrors={clearErrors}
              errors={errors}
              image={null}
            />
          );
        })}
      </div>

      <div className="d-flex justify-content-end mt-3">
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
