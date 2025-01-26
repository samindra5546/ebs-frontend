import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import ImageDropzone from '../../../shared/components/ImageDropzone';

export function ImageTableRows({
  allImagePosition,
  index,
  disableDelete = true,
  control,
  remove,
  parentIndex
}) {
  const {
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors }
  } = useFormContext();
  const positionWatch = watch(
    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`
  );

  const poiContentsWatch = watch(
    `pointsOfInterests.${parentIndex}.pointsOfInterestContents`
  );

  useEffect(() => {
    positionValidation();
  }, [positionWatch, poiContentsWatch]);

  const positionValidation = () => {
    const coverCount = poiContentsWatch
      ?.map((item) => item?.position)
      ?.filter((item) => item == '2').length;

    if (coverCount < 1) {
      setError(
        `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.positionError`,
        {
          message: `At least one image should be Cover`,
          type: 'custom'
        }
      );
    } else if (coverCount > 1) {
      setError(
        `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.positionError`,
        {
          message: `Only one image should be Cover`,
          type: 'custom'
        }
      );
    } else {
      clearErrors(`pointsOfInterests.${parentIndex}.pointsOfInterestContents`);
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
