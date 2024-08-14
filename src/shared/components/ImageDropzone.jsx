import { Fragment } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { sizeOfFile } from '../utils/helperUtils';

const ImageDropzone = ({
  control,
  lengthInfo,
  widthInfo,
  aspectRatioInfo,
  registerName,
  accept,
  setValue = () => {},
  filePathName,
  directive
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
              setValue && filePathName && setValue(filePathName, files[0].name);
            }}
            noClick
            maxFiles={1}
            accept={accept}>
            {({ getRootProps, getInputProps, open, fileRejections }) => (
              <div
                {...getRootProps({
                  className: 'dropzone col-lg-11',
                  style: {
                    aspectRatio: aspectRatioInfo,
                    width: widthInfo,
                    maxHeight: 200
                  }
                })}>
                <input {...getInputProps()} />
                {!value ? (
                  <div className="dropzone__selector d-flex flex-column justify-content-center align-items-center">
                    <p className="text-primary ">
                      Select File from your Local Device
                    </p>
                    <p  
                      className="text-warning "
                      style={{
                        fontSize: '12px'
                      }}>
                      {lengthInfo}
                      <br />
                      {directive && <span className="px-4">{directive}</span>}
                    </p>

                    <button
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-1 choose-image-dzone-btn">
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
                      onClick={() => onChange(null)}>
                      <i className="material-icons">close</i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </Dropzone>
          {!!value && typeof value !== 'string' && (
            <p className="mt-1 fs-12">
              {value?.name} ({sizeOfFile(value?.size)})
            </p>
          )}
          {!!error && <p className="text-danger m-0">{error?.message}</p>}
        </Fragment>
      )}
    />
  );
};

export default ImageDropzone;
