import { useCallback } from 'react';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from '../common/FileRejectionList';
import { bytesToMb, getFileNameFromUrl, mbToBytes } from '../common/utils';

/**
 * A React component for uploading a single image file using react-dropzone and react-hook-form.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.control - React Hook Form's `control` object for form management.
 * @param {string} props.name - Name of the form field associated with the uploader.
 * @param {boolean} [props.isDisabled=false] - Whether the uploader is disabled.
 * @param {string} [props.btnText='Browse'] - Text to display on the upload button.
 * @param {string} [props.btnClassName=""] - Classnames to modify the upload button
 * @param {number} [props.maxSizeInMb] - Maximum allowed file size in megabytes.
 * @param {string|string[]} [props.acceptedFileTypes] - Accepted file types (MIME types or extensions).
 * @returns {JSX.Element} The single image uploader component.
 */
export function SingleImageUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  btnClassName = '',
  maxSizeInMb,
  acceptedFileTypes
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        // Setup react-dropzone hooks
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: false,
          multiple: false,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              // Set the uploaded file on successful drop
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? mbToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <div className="single-image-uploader">
            <div className="image-dropzone">
              {/* If no file is uploaded, show the placeholder */}
              {!value ? (
                <div className="image-dropzone-placeholder">
                  <p className="single-image-uploader-label">
                    Select File from your Local Device
                  </p>

                  {/* Upload button */}
                  <div
                    role="button"
                    aria-disabled={isDisabled}
                    className={`single-image-uploader-button ${btnClassName}`}
                    {...(!isDisabled ? getRootProps() : {})}>
                    <div>
                      {!isDisabled && <input {...getInputProps()} />}
                      {btnText}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="image-dropzone-preview">
                  <OverlayTrigger
                    placement="bottom"
                    delay={{ show: 250, hide: 400 }}
                    overlay={
                      <Tooltip className="file-preview-tooltip">
                        <p className="file-name">
                          Name:{' '}
                          {value instanceof File
                            ? value.name
                            : getFileNameFromUrl(value)}
                        </p>
                        {value instanceof File && (
                          <p className="file-size">
                            {' '}
                            Size: {bytesToMb(value.size)}MB
                          </p>
                        )}
                      </Tooltip>
                    }>
                    <i className="info-icon fa-solid fa-info"></i>
                  </OverlayTrigger>

                  {/* Display image preview */}
                  {value instanceof File && (
                    <img
                      src={URL.createObjectURL(value)}
                      alt="image preview"
                      onLoad={(e) => {
                        // Revoke the object URL after image loads to free memory
                        URL.revokeObjectURL(e.target.src);
                      }}
                    />
                  )}

                  {typeof value === 'string' && (
                    <img src={value} alt="image preview" />
                  )}

                  {/* Remove file button */}
                  <button
                    type="button"
                    className="uploader-preview-close-button"
                    onClick={() => onChange(null)}>
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
            </div>

            {/* Display file rejection messages */}
            <FileRejectionList fileRejections={fileRejections} />

            {/* Display validation error */}
            {error && <p className="error-message">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

