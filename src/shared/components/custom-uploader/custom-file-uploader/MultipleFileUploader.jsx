import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MBToBytes } from '../../../utils/validation';
import FileRejectionList from '../common/FileRejectionList';
import FilePreviewItem from './FilePreviewItem';

/**
 * Uploads multiple files with validation and drag-and-drop support.
 * Uses react-hook-form and react-dropzone.
 *
 * @param {...SingleFileUploaderProps} props - Component props (same as SingleFileUploader)
 * @returns {JSX.Element} The rendered component.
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
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple: true,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              // Ensure `value` is handled properly as an array
              const existingFiles = value && Array.isArray(value) ? value : [];

              // Filter out duplicates
              const newFiles =
                acceptedFiles && Array.isArray(acceptedFiles)
                  ? acceptedFiles?.filter((file) => {
                      return !existingFiles.some((storedFile) => {
                        // Handle both string and File types
                        if (typeof storedFile === 'string') {
                          return storedFile === file; // Compare string with file
                        }
                        if (storedFile instanceof File) {
                          return storedFile.path === file.path; // Compare File objects
                        }
                        return false;
                      });
                    })
                  : [];

              // Map the new files if needed
              const mappedNewFiles = newFiles.map((newFile) => newFile);

              const files = [...existingFiles, ...mappedNewFiles];

              onChange(files);
            },
            [value, onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: maxFiles || 0
        });

        return (
          <div className="multiple-file-uploader">
            {/* Uploader button  */}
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

            {value && Array.isArray(value) && !!value.length && (
              <div className="file-preview-list">
                {value.map((file, index) => (
                  <FilePreviewItem
                    key={index}
                    value={file}
                    onDelete={() =>
                      onChange(value.filter((_, idx) => idx !== index))
                    }
                  />
                ))}
              </div>
            )}

            <FileRejectionList fileRejections={fileRejections} />

            {error && <p className="text-danger mt-2">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

