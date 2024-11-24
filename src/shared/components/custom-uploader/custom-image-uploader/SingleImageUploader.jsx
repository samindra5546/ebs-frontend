import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MBToBytes } from '../../utils/validation';
import FileRejectionList from '../custom-uploader/common/FileRejectionList';

/**
 * Uploads a single image using react-hook-form and react-dropzone.
 * Supports file type, size validation, preview & removal.
 */
export function SingleImageUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  maxSizeInMb,
  acceptedFileTypes
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: false,
          multiple: false,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <div className="single-image-uploader">
            <div className="image-dropzone">
              {!value ? (
                <div className="image-dropzone-placeholder">
                  <p className="single-image-uploader-label">
                    Select File from your Local Device
                  </p>

                  <div
                    role="button"
                    aria-disabled={isDisabled}
                    className="single-image-uploader-button">
                    <div {...(!isDisabled ? getRootProps() : {})}>
                      {!isDisabled && <input {...getInputProps()} />}
                      {btnText}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="image-dropzone-preview">
                  {/* Image preview */}
                  {value instanceof File && (
                    <img
                      src={URL.createObjectURL(value)}
                      alt="image preview"
                      onLoad={(e) => {
                        URL.revokeObjectURL(e.target.src);
                      }}
                    />
                  )}

                  {typeof value == 'string' && (
                    <img src={value} alt="image preview" />
                  )}

                  {/* Close button */}
                  <button
                    className="uploader-preview-close-button"
                    role="button"
                    onClick={() => onChange(null)}>
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
            </div>

            <FileRejectionList fileRejections={fileRejections} />

            {error && <p className="error-message">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

