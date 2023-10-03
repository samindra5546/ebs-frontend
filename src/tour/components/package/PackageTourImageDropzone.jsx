import { Fragment } from "react";
import Dropzone from "react-dropzone";
import { Controller } from "react-hook-form";
import { sizeOfFile } from "../../../utils/helperUtils";
import { v4 as uuidv4 } from "uuid";

const PackageTourImageDropzone = ({
  control,
  lenghtInfo,
  widthInfo,
  callback,
  aspectRatioInfo,
  registerName,
  imageWidth,
  imageHeight,
  registerpath,
  setValue,
  index,
  parentIndex,
}) => {
  async function convertLegacy(source, type) {
    let image = await createImageBitmap(source);

    let canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;

    let context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);

    let result = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob != null) {
            resolve(blob);
          } else {
            reject(new Error("Failed to convert file"));
          }
        },
        type,
        1,
      );
    });

    image.close();
    return result;
  }

  const updateValues = (value) => {
    setValue(
      `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`,
      value,
    );

    console.log({ value });
  };

  const getUniqueId = () => {
    const id = uuidv4();
    return id;
  };
  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Fragment>
          <Dropzone
            onDrop={(files) => {
              onChange(files[0]);
              updateValues(files[0].name);
            }}
            // onDrop={console.log}
            noClick
            accept={{
              "image/jpeg": [],
              "image/png": [],
              "image/webp": [],
              "image/svg": [".svg"],
            }}
          >
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  className: "dropzone col-lg-10",
                  style: {
                    aspectRatio: aspectRatioInfo,
                    width: widthInfo,
                    maxHeight: 200,
                  },
                })}
              >
                <input {...getInputProps()} />
                {!value ? (
                  <div className="dropzone__selector">
                    <p className="text-primary ">
                      Drag and drop your image here...
                    </p>
                    <p
                      className="text-primary "
                      style={{
                        fontSize: "12px",
                        fontStyle: "italic",
                      }}
                    >
                      {lenghtInfo}
                    </p>

                    <button
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-2 choose-image-dzone-btn"
                    >
                      Choose image
                    </button>
                  </div>
                ) : (
                  <div className="dropzone__preview ">
                    <img
                      src={
                        typeof value === "string"
                          ? value
                          : URL.createObjectURL(value)
                      }
                      alt=""
                      style={{
                        aspectRatio: aspectRatioInfo,
                        width: imageWidth,
                        height: imageHeight,
                        objectFit: "contain",
                      }}
                    />
                    <button
                      className="dropzone__preview__remove"
                      onClick={() => onChange(null)}
                    >
                      <i className="material-icons">close</i>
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
            <p className="text-danger m-0">{errors[registerName]?.message}</p>
          )}
        </Fragment>
      )}
    />
  );
};

export default PackageTourImageDropzone;
