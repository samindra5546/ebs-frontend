import React, { useEffect, useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { FaTrashAlt } from 'react-icons/fa';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import ImageDropzone from '../../../shared/components/ImageDropzone';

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
                  position: ''
                  // videoLink: ''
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

  //getting all image positions
  const {
    isLoading: allImagePositionsLoading,
    data: allImagePosition = [],
    refetch
  } = useGetQuery(
    [`/locations/position/dropDown`],
    `/locations/position/dropDown`
  );

  return (
    <div>
      <AppCardHeader className="mb-2" title="Upload Image" isRequired />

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

function ImageTableRows({
  allImagePosition,
  index,
  disableDelete = true,
  control,
  remove,
  getValues,
  watch,
  errors,
  setError,
  clearErrors,
  setValue = () => {},
  register,
  parentIndex,
  image = []
}) {
  // const [imageIndex, setImageIndex] = useState(0)
  const [errorState, setErrorState] = useState('');

  const positionWatch = watch(
    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`
  );

  const poiContentsWatch = watch(
    `pointsOfInterests.${parentIndex}.pointsOfInterestContents`
  );

  useEffect(() => {
    positionValidation();
  }, [positionWatch]);

  const positionValidation = () => {
    const allPositions = poiContentsWatch?.map((item) => item?.position) || [];
    const coverImages = allPositions.filter((item) => item == '2'); // 2 = Cover
    const currentPosition = positionWatch;

    // Check for at least one "cover" image
    if (coverImages.length < 1 && currentPosition == '1') {
      setError(
        `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.positionError`,
        {
          message: `At least one image must be set as "Cover".`,
          type: 'custom'
        }
      );
    }
    // Ensure only one "cover" image exists
    else if (coverImages.length > 1 && currentPosition == '2') {
      setError(
        `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.positionError`,
        {
          message: `Only one image can be set as "Cover".`,
          type: 'custom'
        }
      );
    }
    // Clear errors if the position is valid
    else {
      clearErrors(
        `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.positionError`
      );
    }
  };

  return (
    <div key={index} className="mb-1">
      <div className="row border border rounded">
        <div className="form-group mb-5 col-lg-6">
          <label className="col-lg-12 col-form-label" htmlFor="">
            {`Select Image #${index + 1}`}
          </label>
          <div className="col-lg-12">
            <ImageDropzone
              accept={{
                'image/jpeg': [],
                'image/png': [],
                'image/webp': [],
                'image/svg': ['.svg']
              }}
              registerName={`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.file`}
              control={control}
              aspectRatioInfo={'16/9'}
              setValue={setValue}
              filePathName={`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`}
            />
          </div>
        </div>
        <div className="form-group mb-5 col-lg-6">
          <div className="mb-2">
            <label className="col-lg-12 col-form-label" htmlFor="position">
              Select Position
              <span className="text-danger mx-1">*</span>
            </label>
            <div className="col-lg-12">
              <Controller
                control={control}
                name={`pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className={`form-select ${
                        error?.message ? 'border-danger' : ''
                      }`}
                      id="imagePosition-id"
                      {...field}>
                      <option value={''} hidden>
                        Select one
                      </option>
                      {allImagePosition?.map(({ name = '', id = '' }) => (
                        <option value={id} key={id}>
                          {name}
                        </option>
                      ))}
                    </select>

                    {error && (
                      <p className="text-danger m-0"> {error?.message}</p>
                    )}

                    {errors && !error && (
                      <p className="text-danger m-0">
                        {errors.pointsOfInterests &&
                          parentIndex in errors.pointsOfInterests &&
                          errors.pointsOfInterests[parentIndex]
                            .pointsOfInterestContents &&
                          index in
                            errors.pointsOfInterests[parentIndex]
                              .pointsOfInterestContents &&
                          errors?.pointsOfInterests[parentIndex]
                            ?.pointsOfInterestContents[index]?.positionError
                            ?.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>
          </div>
          {/* <div className="mb-3">
            <label className="col-lg-12 col-form-label" htmlFor="videoLink">
              Vlog Link
            </label>
            <div className="col-lg-12">
              <input
                type="text"
                className="form-control"
                placeholder="Enter Vlog Link"
                {...register(
                  `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`
                )}
              />
            </div>
          </div> */}
          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-danger"
              disabled={disableDelete}
              onClick={() => {
                remove(index);
              }}>
              <i className="fa fa-trash px-2"></i>
              Image
            </button>
          </div>
        </div>
      </div>
    </div>

    //
  );
}

export default PointsOfInterest;
