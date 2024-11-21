import { Fragment, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MBToBytes } from '../../utils/validation';
import { getFileNameFromUrl } from '../custom-image-uploader/utils';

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
export function SingleFileUploader({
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
            async (acceptedFiles) => {
              if (
                acceptedFiles &&
                Array.isArray(acceptedFiles) &&
                !!acceptedFiles.length
              ) {
                let file = acceptedFiles[0];
                onChange(file);
              }
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <Fragment>
            <div className="row">
              <div className="col-lg-6">
                <div className="d-flex align-items-center justify-content-between gap-3">
                  <div
                    role="button"
                    aria-disabled={isDisabled}
                    className={`btn btn-secondary d-flex align-items-center justify-content-between ${isDisabled && 'disabled'}`}>
                    <div {...(!isDisabled ? getRootProps() : {})}>
                      {!isDisabled && <input {...getInputProps()} />}
                      {btnText}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {value && (
              <div className="d-flex gap-1">
                {value instanceof File && (
                  <a
                    href={URL.createObjectURL(value)}
                    target="_blank"
                    rel="noreferrer">
                    {value.name}
                  </a>
                )}

                {/* TODO: Need to update this  */}
                {typeof value == 'string' && (
                  <a href={value} target="_blank" rel="noreferrer">
                    {getFileNameFromUrl(value)}
                  </a>
                )}

                <button
                  className="bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
                  role="button"
                  style={{
                    width: '1.7rem',
                    height: '1.7rem'
                  }}
                  onClick={() => onChange(null)}>
                  <i className="material-icons">close</i>
                </button>
              </div>
            )}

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

