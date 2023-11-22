import { Fragment } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { sizeOfFile } from '../../tour-utils/helperUtils';

export const BrochureUpload = ({ control, path }) => {
  return (
    <Fragment>
      <Controller
        control={control}
        name={path ? 'brochure' : 'brochurePath'}
        render={({ field: { onChange, value }, formState: { errors } }) => (
          <Fragment>
            <Dropzone
              onDrop={(files) => {
                onChange(files[0]);
              }}
              noClick
              accept={{
                'application/pdf': []
              }}>
              {({ getRootProps, getInputProps, open }) => (
                <div
                  {...getRootProps({
                    className: 'dropzone col-lg-12'
                    //   style: {
                    //     aspectRatio: aspectRatioInfo,
                    //     width: widthInfo,
                    //     maxHeight: 200,
                    //   },
                  })}>
                  <input {...getInputProps()} />
                  {!value ? (
                    <div className="dropzone__selector py-4">
                      <p className="text-primary ">Drag and drop here...</p>

                      <button
                        type="button"
                        onClick={open}
                        className="btn btn-primary mt-2 choose-image-dzone-btn">
                        Choose Brochure
                      </button>
                    </div>
                  ) : (
                    <div className="dropzone__selector py-5 px-3">
                      {!!value && typeof value !== 'string' ? (
                        <p className="m-0 fs-12 w-100">
                          {value?.name} ({sizeOfFile(value?.size)})
                        </p>
                      ) : typeof value === 'string' ? (
                        <p className="m-0 fs-12 w-100">{value}</p>
                      ) : null}
                      <button
                        className="dropzone__preview__remove"
                        onClick={() => onChange(null)}>
                        <i className="material-icons">close</i>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Dropzone>
            {!!errors && (
              <p className="text-danger m-0">
                {errors['brochurePath']?.message}
              </p>
            )}
          </Fragment>
        )}
      />
    </Fragment>
  );
};
