import React, { Fragment } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';

const ImageInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  aspectRatio = 6 / 2,
  recommendation = '',
  readOnly = false,
  hideErrorMessage = false,
  width = '100%',
  height = 'unset',
  isClearable = true
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({
        field: { onChange: fieldOnChange, value: fieldValue },
        fieldState: { error }
      }) => (
        <Fragment>
          <Dropzone
            noClick
            disabled={readOnly}
            onDrop={(files) => {
              fieldOnChange(files[0]);
            }}
            accept={{
              'image/jpeg': [],
              'image/png': [],
              'image/webp': [],
              'image/svg': ['.svg']
            }}>
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  name,
                  className: 'dropzone',
                  style: {
                    aspectRatio,
                    width: width,
                    height: height,
                    maxWidth: '100%'
                  }
                })}>
                <input id={`input-${name}`} {...getInputProps()} />
                {!readOnly && (
                  <label
                    htmlFor={`input-${name}`}
                    className={`dropzone__selector ${
                      fieldValue ? 'dropzone__selector__hidden' : ''
                    }`}>
                    <div className="dropzone__selector__content">
                      <button
                        type="button"
                        onClick={open}
                        className="btn btn-primary dropzone__selector__content__btn">
                        Drag and drop or <br /> Click to select an image here..
                      </button>

                      {!!recommendation && (
                        <p className="dropzone__selector__content__recommendation">
                          <small>{recommendation}</small>
                        </p>
                      )}
                    </div>
                  </label>
                )}

                {!!fieldValue && (
                  <div className="dropzone__preview ">
                    <img
                      src={
                        typeof fieldValue === 'string'
                          ? fieldValue
                          : URL.createObjectURL(fieldValue)
                      }
                      alt=""
                      style={{
                        objectFit: 'contain',
                        aspectRatio: aspectRatio,
                        width: width,
                        height: height
                      }}
                    />
                    {!!isClearable && (
                      <button
                        className="dropzone__preview__remove"
                        onClick={() => fieldOnChange(null)}>
                        <i className="material-icons">close</i>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </Dropzone>

          {/* {!!value && typeof value !== 'string' && (
            <p className="m-0 fs-12">
              {value?.name} ({sizeOfFile(value?.size)})
            </p>
          )} */}

          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default ImageInputController;
