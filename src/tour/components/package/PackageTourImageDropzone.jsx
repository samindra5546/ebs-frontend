import { Fragment } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { sizeOfFile } from '../../../shared/utils/helperUtils';

const PackageTourImageDropzone = ({
  control,
  lengthInfo,
  widthInfo,
  aspectRatioInfo,
  registerName,
  imageWidth,
  imageHeight,
  maxSize,
  setValue,
  isDisableIndex = false,
  trigger = () => {}
}) => {
  const selectorConditions = {};
  if (isDisableIndex) {
    selectorConditions.style = { zIndex: 0 };
  }
  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        return (
          <Fragment>
            <Dropzone
              onDrop={(files) => {
                onChange(files[0]);
                trigger(registerName?.split('.')?.[0]);
              }}
              noClick
              accept={{
                'image/jpeg': [],
                'image/png': [],
                'image/webp': [],
                'image/svg': ['.svg']
              }}>
              {({ getRootProps, getInputProps, open }) => (
                <div
                  {...getRootProps({
                    className: 'dropzone col-lg-10 ',
                    style: {
                      aspectRatio: aspectRatioInfo,
                      width: '100%',
                      maxWidth: widthInfo,
                      maxHeight: 200,
                      zIndex: 0
                    }
                  })}>
                  <input {...getInputProps()} />
                  {!value ? (
                    <div
                      className="dropzone__selector px-5 text-center d-flex flex-column justify-content-center align-items-center"
                      {...selectorConditions}>
                      <p className="text-primary">
                        Drag and drop image from local device...
                      </p>
                      <p
                        className="text-primary "
                        style={{
                          fontSize: '.75rem',
                          fontStyle: 'italic'
                        }}>
                        {lengthInfo}
                      </p>

                      <button
                        type="button"
                        onClick={open}
                        className="btn btn-primary mt-2 choose-image-dzone-btn">
                        Choose image
                      </button>
                    </div>
                  ) : (
                    <div className="dropzone__preview">
                      <img
                        src={
                          typeof value === 'string'
                            ? value
                            : URL.createObjectURL(value)
                        }
                        alt=""
                        style={{
                          aspectRatio: aspectRatioInfo,
                          width: imageWidth,
                          height: imageHeight,
                          objectFit: 'contain'
                        }}
                      />
                      <button
                        className="dropzone__preview__remove"
                        onClick={() => {
                          onChange(null);
                          trigger(registerName?.split('.')?.[0]);
                        }}>
                        <i className="material-icons">close</i>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </Dropzone>
            {!!value && typeof value !== 'string' && (
              <p className="m-0 fs-12">
                {value?.name} ({sizeOfFile(value?.size)})
              </p>
            )}
            {!!error && <p className="text-danger m-0">{error?.message}</p>}
          </Fragment>
        );
      }}
    />
  );
};

export default PackageTourImageDropzone;

