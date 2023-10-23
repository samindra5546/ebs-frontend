import React, {useState} from "react";
import LocationImageDropzone from "./LocationImageDropzone";
import login from "../../../admin/Pages/Auth/Login";

const LocationImageTableRows = ({
  allImagePosition,
  index,
  disableDelete = true,
  control,
  remove,
  setValue,
  register,
  getValues
}) => {
  const [isStatusActive, setIsStatusActive] = useState(true);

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
              // lenghtInfo={"(Width: 240px X Height: 88px)"}
              aspectRatioInfo={"350/150"}
              // widthInfo={"500px"}
              registerName={`locationImages.${index}`}
              register={register}
              setValue={setValue}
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
                  defaultChecked={getValues(`locationContents.${index}.isActive`) !== undefined ? getValues(`locationContents.${index}.isActive`) : true}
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
                Select one
              </option>
              {allImagePosition?.map(({ name = "", id = "" }) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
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
