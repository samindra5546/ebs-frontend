import { Fragment } from "react";
import Dropzone from "react-dropzone";
import { Controller } from "react-hook-form";
import { sizeOfFile } from "../../tour-utils/helperUtils";

export const PackageImageDropZone = ({
                           control,
                           lenghtInfo,
                           widthInfo,
                           aspectRatioInfo,
                           registerName,
                       }) => {

    return (
        <Controller
            control={control}
            name={registerName}
            render={({ field: { onChange, value }, formState: { errors } }) => (
                <Fragment>
                    <Dropzone
                        onDrop={(files) => {
                            onChange(files[0]);
                        }}
                        noClick
                        accept={{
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
                                            <br/>
                                            <span className="px-4">Use Only SVG Image</span>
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
                                                width: '100%',
                                                height: '100%',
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
