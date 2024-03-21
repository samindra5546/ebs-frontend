import { Fragment } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { sizeOfFile } from '../../../shared/utils/helperUtils';

const LocationImageDropzone = ({
  control,
  aspectRatioInfo,
  registerName,
  watch,
  setValue,
  index,
  acceptType,
  setError,
  errors,
  clearErrors
}) => {
  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Fragment>
          <Dropzone
            onDrop={(files) => {
              onChange(files[0]);
              setValue(`locationContents.${index}.path`, files[0].name);
            }}
            noClick
            accept={acceptType}>
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  className: 'dropzone col-lg-10',
                  style: {
                    aspectRatio: aspectRatioInfo,
                    // width: widthInfo,
                    maxHeight: 200
                  }
                })}>
                <input {...getInputProps()} />
                {!value ? (
                  <div className="dropzone__selector">
                    <p className="text-primary ">
                      Drag and drop image from local device...
                    </p>
                    <p
                      className="text-primary "
                      style={{
                        fontSize: '12px',
                        fontStyle: 'italic'
                      }}>
                      {/*{lenghtInfo}*/}
                    </p>

                    <button
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-2 choose-image-dzone-btn">
                      Choose image
                    </button>
                  </div>
                ) : (
                  <div className="dropzone__preview ">
                    <img
                      src={
                        typeof value === 'string'
                          ? value
                          : URL.createObjectURL(value)
                      }
                      alt=""
                      style={{
                        aspectRatio: aspectRatioInfo,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain'
                      }}
                    />

                    <button
                      className="dropzone__preview__remove"
                      onClick={() => {
                        onChange(null);
                        // clearErrors(`locationContents.${index}.position`)
                      }}>
                      <i className="material-icons">close</i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </Dropzone>
          {!!value && typeof value !== 'string' && (
            <p className="my-2 fs-12">
              {value?.name} ({sizeOfFile(value?.size)})
            </p>
          )}
          {!!error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default LocationImageDropzone;

