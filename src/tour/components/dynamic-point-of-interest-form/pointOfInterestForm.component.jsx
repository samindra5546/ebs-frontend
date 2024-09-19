import React, { useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { FaTrashAlt } from 'react-icons/fa';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import CustomFileUploader from '../../../shared/components/custom-file-uploader/CustomFileUploader';
import { POINT_OF_INTERESTS_MAX_IMAGE_SIZE_IN_MB } from '../location/LocationSchema';

const POI_ACCEPTED_FILE_TYPE = { 'image/*': [], 'image/svg': ['.svg'] };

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
              pointsOfInterestContents: null
            });
          }}>
          + Add Points of Interest
        </button>
      </div>
    </>
  );
}

function SinglePointOfInterest({
  setAddPoi,
  register,
  index,
  disableDelete,
  control,
  remove,
  getValues
}) {
  const [poiStatus, setPoiStatus] = useState(true);

  console.log(
    `pointsOfInterests.${index}.pointsOfInterestContents`,
    getValues(`pointsOfInterests.${index}.pointsOfInterestContents`)
  );

  return (
    <div className="container px-5" style={{ position: 'relative' }}>
      <div className="card shadow-md border border-primary">
        <div className="card-body">
          <div className="row mb-3">
            <div className="d-flex justify-content-between">
              <button
                type="button"
                style={{ background: '#EAE0FF', cursor: 'auto' }}
                className="btn ">
                {index + 1 >= 10 ? `# ${index + 1}` : `# 0${index + 1}`}
              </button>
              <button
                onClick={() => {
                  remove(index);

                  disableDelete && setAddPoi(false);
                }}
                type="button"
                className="btn btn-danger ">
                <FaTrashAlt />
              </button>
            </div>
          </div>
          <div className="row px-2">
            <div className="row">
              <div className="col-lg-8">
                <div className="form-group mb-4 row">
                  <label className="col-lg-5 col-form-label" htmlFor="poiName">
                    Point of Interest Name
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-5">
                    <Controller
                      control={control}
                      name={`pointsOfInterests.${index}.poiName`}
                      render={({ field, fieldState: { error } }) => (
                        <>
                          <input
                            {...field}
                            type="text"
                            className="form-control"
                            placeholder="Write Points of Interest Name Here"
                          />

                          {error && (
                            <p className="text-danger m-0"> {error?.message}</p>
                          )}
                        </>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-8">
                <div className="form-group mb-4 row">
                  <label
                    className="col-lg-5 col-form-label"
                    htmlFor="description">
                    Point of Interest Description
                  </label>
                  <div className="col-lg-7">
                    <textarea
                      rows={3}
                      type="text"
                      className="form-txtarea form-control"
                      placeholder="Write Point of Interests Description Here"
                      {...register(`pointsOfInterests.${index}.description`)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-8">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-5 col-form-label"
                    htmlFor="val-isActive">
                    Status
                  </label>
                  <div className="col-lg-6">
                    <div className="form-check form-switch">
                      <input
                        defaultChecked={
                          getValues(`pointsOfInterests.${index}.isActive`) !=
                          undefined
                            ? getValues(`pointsOfInterests.${index}.isActive`)
                            : true
                        }
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="isActive"
                        onClick={() => setPoiStatus(!poiStatus)}
                        {...register(`pointsOfInterests.${index}.isActive`)}
                      />
                      <label htmlFor="isActive" className="form-check-label">
                        {getValues(`pointsOfInterests.${index}.isActive`) ==
                        true
                          ? 'Active'
                          : 'Inactive'}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <AppCardHeader className="mb-3" title="Upload Image" isRequired />

              <CustomFileUploader
                control={control}
                register={register}
                name={`pointsOfInterests.${index}.pointsOfInterestContents`}
                isMultiple={true}
                btnText="Browse Images"
                maxSizeInMb={POINT_OF_INTERESTS_MAX_IMAGE_SIZE_IN_MB}
                acceptedFileTypes={POI_ACCEPTED_FILE_TYPE}
                maxFiles={4}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PointsOfInterest;

