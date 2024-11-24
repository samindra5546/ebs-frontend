import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from '../common/FileRejectionList';
import { FilePreviewItem } from './FilePreviewItem';
import { MBToBytes } from '../../../utils/helperUtils';

/**
 * A React component for uploading multiple files with support for file type validation, size limits,
 * and preview functionality using `react-dropzone` and `react-hook-form`.
 *
 * @param {Object} props - Component properties.
 * @param {Object} props.control - React Hook Form's `control` object for form management.
 * @param {string} props.name - Name of the form field associated with the file uploader.
 * @param {boolean} [props.isDisabled=false] - Whether the file uploader is disabled.
 * @param {string} [props.btnText='Browse'] - Text displayed on the upload button.
 * @param {number} [props.maxSizeInMb] - Maximum file size allowed (in megabytes).
 * @param {number} [props.maxFiles] - Maximum number of files allowed.
 * @param {string|string[]} [props.acceptedFileTypes] - List of accepted file types (MIME types or extensions).
 * @returns {JSX.Element} The multiple file uploader component.
 */
export function MultipleFileUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  maxSizeInMb,
  maxFiles,
  acceptedFileTypes
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        // Configure dropzone hooks for file upload behavior
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple: true,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              const existingFiles = value && Array.isArray(value) ? value : [];

              // Filter out duplicate files
              const newFiles =
                acceptedFiles?.filter((file) => {
                  return !existingFiles.some((storedFile) => {
                    if (typeof storedFile === 'string') {
                      return storedFile === file;
                    }
                    if (storedFile instanceof File) {
                      return storedFile.path === file.path;
                    }
                    return false;
                  });
                }) || [];

              // Update the value with the new and existing files
              const files = [...existingFiles, ...newFiles];
              onChange(files);
            },
            [value, onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: maxFiles || 0
        });

        return (
          <div className="multiple-file-uploader">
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

            {/* File preview list */}
            {value && Array.isArray(value) && !!value.length && (
              <div className="file-preview-list">
                {value.map((file, index) => (
                  <FilePreviewItem
                    key={index}
                    value={file}
                    onDelete={() =>
                      // Remove the file at the specified index
                      onChange(value.filter((_, idx) => idx !== index))
                    }
                  />
                ))}
              </div>
            )}

            {/* Display file rejection messages */}
            <FileRejectionList fileRejections={fileRejections} />

            {/* Display validation error */}
            {error && <p className="text-danger mt-2">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

