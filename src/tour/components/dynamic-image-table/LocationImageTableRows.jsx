import React, {useEffect, useState} from "react";
import LocationImageDropzone from "./LocationImageDropzone";

const LocationImageTableRows = ({
  allImagePosition,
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
  const [isStatusActive, setIsStatusActive] =
    useState(getValues(`locationContents.${index}.isActive`) === undefined ? true :
      getValues(`locationContents.${index}.isActive`))
  console.log(getValues(`locationContents.${index}.isActive`))
  const hasImage = watch(`locationImages.${index}`)
  const hasPosition = watch(`locationContents.${index}.position`)

  // useEffect(() => {
  //   if ((hasImage !== undefined) && (hasPosition === '')) {
  //     setError(`locationContents.${index}.position`, {type: 'required', message: 'Position is required'})
  //   }
  // }, [hasImage, hasPosition])

  return (
    <div key={index} className="mb-5">
      <div className="row border border rounded">
        <div className="form-group mb-5 col-lg-6">
          <label className="col-lg-12 col-form-label" htmlFor="">
            Select Image
          </label>
          <div className="col-lg-12">
            <LocationImageDropzone
              index={index}
              control={control}
              aspectRatioInfo={"350/150"}
              registerName={`locationImages.${index}`}
              setValue={setValue}
              watch={watch}
              setError={setError}
              errors={errors}
              clearErrors={clearErrors}
              acceptType={{
                "image/jpeg": [],
                "image/png": [],
                "image/webp": [],
                "image/svg": [".svg"],
              }}
            />
          </div>
        </div>
        <div className="form-group mb-5 col-lg-6">
          <div>
            <label
              className="col-lg-4 col-form-label" htmlFor="isActive">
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
                <p className="form-check-label">
                  {isStatusActive ? 'Active' : 'Inactive'}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-3">
            <label className="col-lg-12 col-form-label" htmlFor="position">
              Select Position
              <span className="text-danger ps-1">*</span>
            </label>
            <select
              className="form-select"
              defaultValue={''}
              {...register(`locationContents.${index}.position`)}>
              <option value={""} hidden>
                --Select--
              </option>
              {allImagePosition?.map(({ name = "", id = "" }) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
            <p className="text-danger m-0">
              {/*{errors?.locationContents && errors?.locationContents[index]?.position?.message}*/}
            </p>
          </div>

          <div className="d-flex justify-content-end">
            <button
              className="btn btn-danger"
              disabled={disableDelete}
              onClick={() => {
                remove(index)
                let locationImages = getValues("locationImages")
                locationImages.splice(index, 1)
              }}
            >
              <i className="fa fa-trash px-2"></i>
              Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocationImageTableRows;
