import { Fragment, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MBToBytes } from '../../utils/validation';
import { convertFileToBase64 } from './utils';

/**
 * A React component for uploading a single image file.
 *
 * This component integrates `react-hook-form` and `react-dropzone` to provide a
 * controlled file input for image uploads. It supports features like:
 * - File type restrictions
 * - Maximum file size validation
 * - Customizable button text
 * - File preview with remove option
 *
 * @param {Object} props - The component props.
 * @param {Object} props.control - The control object from `react-hook-form`.
 * @param {string} props.name - The name of the form field.
 * @param {boolean} [props.isDisabled=false] - Disables the file upload functionality.
 * @param {string} [props.btnText='Browse'] - Text displayed on the file upload button.
 * @param {number} [props.maxSizeInMb] - Maximum allowed file size in megabytes.
 * @ see https://react-dropzone.js.org/#section-accepting-specific-file-types
 * @param {string[]} [props.acceptedFileTypes] - List of accepted file MIME types.
 * @returns {JSX.Element} The rendered component.
 */
export function SingleImageUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  maxSizeInMb,
  acceptedFileTypes,
  // TODO: Need discuss about validation process
  isReturnBase64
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
            async (acceptedFiles) => {
              if (
                acceptedFiles &&
                Array.isArray(acceptedFiles) &&
                !!acceptedFiles.length
              ) {
                let file = acceptedFiles[0];

                if (isReturnBase64) {
                  const base64 = await convertFileToBase64(file);
                  onChange(base64);
                } else {
                  onChange(file);
                }
              }
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <Fragment>
            <div
              className="dropzone"
              style={{
                aspectRatio: 16 / 9,
                maxWidth: '320px'
              }}>
              {!value ? (
                <div className="dropzone__selector gap-3 d-flex flex-column justify-content-center align-items-center">
                  <p className="text-primary ">
                    Select File from your Local Device
                  </p>

                  <div
                    role="button"
                    aria-disabled={isDisabled}
                    className="btn btn-primary mt-1 choose-image-dzone-btn d-flex align-items-center">
                    <div {...(!isDisabled ? getRootProps() : {})}>
                      {!isDisabled && <input {...getInputProps()} />}
                      {btnText}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="dropzone__preview">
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

                  <button
                    className="dropzone__preview__remove"
                    onClick={() => onChange(null)}>
                    <i className="material-icons">close</i>
                  </button>
                </div>
              )}
            </div>

            {fileRejections?.length > 0 && (
              <ul className="mt-3" style={{ marginLeft: '1.25rem' }}>
                {fileRejections.map(({ file, errors }) => (
                  <li key={file.path} style={{ listStyleType: 'disc' }}>
                    {file.path} - {file.size} bytes
                    <ul style={{ marginLeft: '1.25rem' }}>
                      {errors.map((e) => (
                        <li
                          key={e.code}
                          className="text-danger"
                          style={{ listStyleType: 'circle' }}>
                          {e.message}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}

            {error && <p className="text-danger mt-2">{error.message}</p>}
          </Fragment>
        );
      }}
    />
  );
}

