import React, { Fragment } from "react";
import Dropzone from "react-dropzone";
import { Controller } from "react-hook-form";

const ImageDropzone = ({ control }) => {
  return (
    <Controller
      control={control}
      name="image"
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Dropzone onDrop={(files) => onChange(files[0])} noClick>
          {({ getRootProps, getInputProps, open }) => (
            <Fragment>
              <div
                {...getRootProps({
                  className: "dropzone col-lg-10",
                })}
              >
                <input {...getInputProps()} />
                {!!value ? (
                  <div className="dropzone__preview">
                    <img src={URL.createObjectURL(value)} alt="" />
                    <button
                      className="dropzone__preview__remove"
                      onClick={() => onChange(null)}
                    >
                      <i className="material-icons">close</i>
                    </button>
                  </div>
                ) : (
                  <Fragment>
                    <p className="text-primary ">
                      Drop campaign image or click to select
                    </p>

                    <button
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-2"
                    >
                      Choose image
                    </button>
                  </Fragment>
                )}
              </div>
              {errors && (
                <p className="text-danger m-0">{errors.image?.message}</p>
              )}
            </Fragment>
          )}
        </Dropzone>
      )}
    />
  );
};

export default ImageDropzone;
