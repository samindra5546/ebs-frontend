import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from '../common/FileRejectionList';
import { FilePreviewItem } from './FilePreviewItem';
import { mbToBytes } from '../common/utils';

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
 * @param {string|string[]|Object} [props.acceptedFileTypes] - List of accepted file types (MIME types or extensions).
 * @param {string} [props.placeholder] - Placeholder text for the input field. If provided, uses the alternative UI style.
 * @returns {JSX.Element} The single file uploader component.
 */
export function SingleFileUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  maxSizeInMb,
  acceptedFileTypes,
  placeholder = ''
}) {
  const validateFileType = (file) => {
    if (!acceptedFileTypes) return null;

    // if acceptedFileTypes is provided, validate against them
    const validTypes = Array.isArray(acceptedFileTypes)
      ? acceptedFileTypes
      : Object.keys(acceptedFileTypes);

    if (validTypes.length > 0 && !validTypes.includes(file.type)) {
      return {
        code: 'invalid-file-type',
        message: `Invalid file type. Accepted types: ${validTypes.join(', ')}`
      };
    }
    return null;
  };

  // determine if we should use the alternative UI style
  const useAltStyle = !!placeholder;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          multiple: false,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes || undefined,
          validator: acceptedFileTypes ? validateFileType : undefined,
          onDrop: useCallback(
            (acceptedFiles) => {
              // Pass the selected file to the form handler
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? mbToBytes(maxSizeInMb) : undefined,
          maxFiles: 1
        });

        // get the display filename
        const getDisplayName = () => {
          if (!value)
            return placeholder || 'Drop your file here or click to browse';
          return value instanceof File ? value.name : value.split('/').pop();
        };

        return useAltStyle ? (
          // UI with placeholder
          <div className="custom-file-upload">
            {/* upload area */}
            <div
              {...getRootProps()}
              className={`upload-area ${isDisabled ? 'disabled' : ''}`}>
              <input {...getInputProps()} />
              <p
                className="upload-text"
                title={
                  value instanceof File ? value.name : value?.split?.('/').pop()
                }>
                {getDisplayName()}
              </p>
              <span className="browse-text">{btnText}</span>
              {maxSizeInMb && (
                <p className="file-hint">
                  {acceptedFileTypes
                    ? `Supported files (max ${maxSizeInMb}MB)`
                    : `Max ${maxSizeInMb}MB`}
                </p>
              )}
            </div>

            {/* preview area */}
            {value && (
              <div className="preview-area">
                <FilePreviewItem
                  value={value}
                  onDelete={() => onChange(null)}
                />
              </div>
            )}

            {/* error messages */}
            <FileRejectionList fileRejections={fileRejections} />
            {error && <p className="error-message">{error.message}</p>}
          </div>
        ) : (
          // UI without placeholder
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

