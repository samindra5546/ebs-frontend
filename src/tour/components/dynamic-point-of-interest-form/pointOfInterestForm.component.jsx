import React from 'react';
// import ImageTableRows from "./image-table-rows.component";
import { useFieldArray } from 'react-hook-form';
import SinglePointOfInterest from './SinglePointOfInterest';

function PointsOfInterest({
  setAddPoi,
  register,
  errors,
  setError,
  clearErrors,
  control,
  watch,
  setValue,
  getValues,
  pointsOfInterests = []
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'pointsOfInterests'
  });

  return (
    <>
      {fields?.map((item, index, arr) => {
        return (
          <SinglePointOfInterest
            register={register}
            errors={errors}
            setError={setError}
            clearErrors={clearErrors}
            disableDelete={arr?.length <= 1}
            key={item?.id}
            index={index}
            control={control}
            remove={remove}
            watch={watch}
            setValue={setValue}
            getValues={getValues}
            pointsOfInterests={pointsOfInterests}
            setAddPoi={setAddPoi}
            pointsOfInterestContents={
              pointsOfInterests[index]?.pointsOfInterestContents
            }
          />
        );
      })}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          style={{
            backgroundColor: '#362465',
            color: 'white',
            marginRight: '2rem'
          }}
          className="btn mb-3"
          onClick={() => {
            append({
              poiName: '',
              description: '',
              isActive: true,
              pointsOfInterestContents: [
                {
                  file: null,
                  position: '',
                  videoLink: ''
                }
              ]
            });
          }}>
          + Add Points of Interest
        </button>
      </div>
    </>
  );
}

export default PointsOfInterest;
