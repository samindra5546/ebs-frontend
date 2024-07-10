import React, { useEffect, useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { useGetQuery } from '../../../shared/api/Mutations';
import ImageDropzone from '../../../shared/components/ImageDropzone';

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
    name: `locationContents`
  });

  //getting all image positions

  return (
    <div className="mt-3">
      <div>
        {fields?.map((item, index) => {
          return (
            <Rows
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

      <div className="d-flex justify-content-end ">
        <button
          type="button"
          style={{ background: '#EAE0FF' }}
          className="btn"
          onClick={() => {
            append();
          }}>
          {fields?.length > 0 ? '+ Add More' : `+ Add Image`}
        </button>
      </div>
    </div>
  );
};

const Rows = ({
  index,
  disableDelete = true,
  control,
  remove,
  setValue,
  register,
  getValues,
  setError,
  errors,
  clearErrors,
  watch
}) => {
  const [isStatusActive, setIsStatusActive] = useState(
    getValues(`locationContents.${index}.isActive`) === undefined
      ? true
      : getValues(`locationContents.${index}.isActive`)
  );

  const positionWatch = watch(`locationContents.${index}.position`);
  const imageContentsWatch = watch(`locationContents`);

  useEffect(() => {
    positionValidation();
  }, [positionWatch]);
  const { data: allImagePosition } = useGetQuery(
    [`/locations/position/dropDown`],
    `/locations/position/dropDown`
  );

  const positionValidation = () => {
    if (
      imageContentsWatch
        ?.map((item) => item?.position)
        ?.filter((item) => item == '2').length < 1 &&
      positionWatch == 1
    ) {
      setError(`locationContents.${index}.positionError`, {
        message: `At Least One Image Should be Cover`,
        type: 'custom'
      });
    } else if (
      imageContentsWatch
        ?.map((item) => item?.position)
        ?.filter((item) => item == '2').length > 1 &&
      positionWatch == 2
    ) {
      setError(`locationContents.${index}.positionError`, {
        message: `Only One Image Should be Cover`,
        type: 'custom'
      });
    } else {
      clearErrors(`locationContents`);
    }
  };

  return (
    <div key={index} className="mb-2 mt-2">
      <div className="row border border rounded">
        <div className="form-group mb-5 col-lg-6">
          <label
            className="col-lg-12 col-form-label py-2"
            htmlFor={`locationContents.${index}.file`}>
            {` Select Image  #${index + 1}`}
          </label>
          <div className="col-lg-12">
            <ImageDropzone
              control={control}
              aspectRatioInfo={'16/9'}
              registerName={`locationContents.${index}.file`}
              setValue={setValue}
              accept={{
                'image/jpeg': [],
                'image/png': [],
                'image/webp': [],
                'image/svg': ['.svg']
              }}
              filePathName={`locationContents.${index}.path`}
            />
          </div>
        </div>
        <div className="form-group mb-5 col-lg-6">
          <div>
            <label className="col-lg-4 col-form-label" htmlFor="isActive">
              Status
            </label>
            <div className="col-lg-6">
              <div className="form-check form-switch">
                <input
                  defaultChecked={isStatusActive}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  onClick={() => {
                    setIsStatusActive(!isStatusActive);
                  }}
                  {...register(`locationContents.${index}.isActive`)}
                />
                <label className="form-check-label mx-2">
                  {isStatusActive ? 'Active' : 'Inactive'}
                </label>
              </div>
            </div>
          </div>

          <div className="form-group mb-5 col-lg-6">
            <div className="mb-2">
              <div>
                <label className="col-form-label" htmlFor="position">
                  Select Position
                  <span className="text-danger ps-1">*</span>
                </label>
                <Controller
                  control={control}
                  name={`locationContents.${index}.position`}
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
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                      {errors?.locationContents && !error && (
                        <p className="text-danger m-0">
                          {index in errors.locationContents &&
                            errors?.locationContents[index]?.positionError
                              ?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-danger"
              disabled={disableDelete}
              onClick={() => {
                remove(index);
                let locationImages = getValues('locationImages');
                locationImages.splice(index, 1);
              }}>
              <i className="fa fa-trash px-2"></i>
              {`Image`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationImageTable;
