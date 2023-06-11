import React, { Fragment } from "react";
import Dropzone from "react-dropzone";
import { Controller } from "react-hook-form";
import { sizeOfFile } from "../../utils/helperUtils";

const ImageDropzone = ({ control }) => {
  return (
    <Controller
      control={control}
      name="image"
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Fragment>
          <Dropzone
            onDrop={(files) => onChange(files[0])}
            noClick
            accept={{
              "image/*": [],
            }}
          >
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  className: "dropzone col-lg-10",
                })}
              >
                <input {...getInputProps()} />
                {!!value ? (
                  <div className="dropzone__preview">
                    <img
                      src={
                        typeof value === "string"
                          ? value
                          : URL.createObjectURL(value)
                      }
                      alt=""
                    />
                    <button
                      className="dropzone__preview__remove"
                      onClick={() => onChange(null)}
                    >
                      <i className="material-icons">close</i>
                    </button>
                  </div>
                ) : (
                  <div className="dropzone__selector">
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
                  </div>
                )}
              </div>
            )}
          </Dropzone>
          {!!value && typeof value !== "string" && (
            <p className="m-0 fs-12">
              {value?.name} ({sizeOfFile(value?.size)})
            </p>
          )}
          {!!errors && (
            <p className="text-danger m-0">{errors.image?.message}</p>
          )}
        </Fragment>
      )}
    />
  );
};

export default ImageDropzone;
