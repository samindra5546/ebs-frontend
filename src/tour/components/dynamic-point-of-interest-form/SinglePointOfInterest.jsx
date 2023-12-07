import React, { useState } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import ImageTable from '../dynamic-image-table/imageTable.component';
import { Controller } from 'react-hook-form';

function SinglePointOfInterest({
  setAddPoi,
  addPoi,
  register,
  errors,
  setError,
  clearErrors,
  index,
  disableDelete,
  control,
  remove,
  watch,
  setValue,
  getValues,

  pointsOfInterestContents
}) {
  const [poiStatus, setPoiStatus] = useState(true);

  return (
    <div className="container px-5" style={{ position: 'relative' }}>
      {/* <div style={{ position: 'absolute', zIndex: 1, right: 60, top: 10 }}>
        <div>
          <button
            className="btn btn-danger shadow"
            onClick={() => {
              remove(index);

              disableDelete && setAddPoi(false);
            }}
          >
            <FaTrashAlt />
          </button>
        </div>
      </div> */}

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
                    {/* {errors && (
              <p className="text-danger m-0">{errors?.latitude?.message}</p>
            )} */}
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

            <div className="col-xl-12">
              <div className="form-group row">
                <ImageTable
                  register={register}
                  index={index}
                  errors={errors}
                  setError={setError}
                  clearErrors={clearErrors}
                  getValues={getValues}
                  setValue={setValue}
                  watch={watch}
                  control={control}
                  pointsOfInterestContents={pointsOfInterestContents}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SinglePointOfInterest;
