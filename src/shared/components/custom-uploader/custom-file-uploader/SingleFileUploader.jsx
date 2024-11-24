import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from '../common/FileRejectionList';
import { FilePreviewItem } from './FilePreviewItem';
import { MBToBytes } from '../../../utils/helperUtils';

/**
 * A React component for uploading a single file with support for file type validation, size limits,
 * and preview functionality using `react-dropzone` and `react-hook-form`.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.control - React Hook Form's `control` object for form management.
 * @param {string} props.name - Name of the form field associated with the file uploader.
 * @param {boolean} [props.isDisabled=false] - Whether the file uploader is disabled.
 * @param {string} [props.btnText='Browse'] - Text displayed on the upload button.
 * @param {number} [props.maxSizeInMb] - Maximum file size allowed (in megabytes).
 * @param {string|string[]} [props.acceptedFileTypes] - List of accepted file types (MIME types or extensions).
 * @returns {JSX.Element} The single file uploader component.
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
        // Configure dropzone hooks for file upload behavior
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: false,
          multiple: false,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              // Pass the selected file to the form handler
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <div className="single-file-uploader">
            {/* File upload button */}
            <div>
              <div
                role="button"
                aria-disabled={isDisabled}
                className={`file-upload-button ${isDisabled && 'disabled'}`}>
                <div {...(!isDisabled ? getRootProps() : {})}>
                  {!isDisabled && <input {...getInputProps()} />}
                  {btnText}
                </div>
              </div>
            </div>

            {/* File preview section */}
            {value && (
              <FilePreviewItem value={value} onDelete={() => onChange(null)} />
            )}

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

