import { Fragment, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MBToBytes } from '../../utils/validation';
import { getFileNameFromUrl } from '../custom-image-uploader/utils';

/**
 * MultipleFileUploader Component
 *
 * This component provides file upload functionality with validation for file size, file type, and file count.
 * It integrates `react-hook-form` for controlled form handling and `react-dropzone` for drag-and-drop support.
 *
 * @param {Object} props - Component props
 * @param {Object} props.control - `react-hook-form` control object
 * @param {string} props.name - Form field name
 * @param {boolean} [props.isDisabled=false] - Disables the uploader if true
 * @param {string} [props.btnText="Browse"] - Text for the upload button
 * @param {number} [props.maxSizeInMb] - Maximum allowed file size in MB
 * @param {number} [props.maxFiles] - Maximum number of files allowed
 * @ see https://react-dropzone.js.org/#section-accepting-specific-file-types
 * @param {Array} [props.acceptedFileTypes] - Allowed file types
 */
// TODO: Need to update styling if needed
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

              // Filter out files that are already in the `existingFiles` array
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

              // Update the value based on `isMultiple`
              onChange([...existingFiles, ...mappedNewFiles]);
            },
            [value, onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: maxFiles || 0
        });

        return (
          <Fragment>
            <div className="gap-lg-0 gap-3 justify-content-center align-items-center">
              <div
                role="button"
                aria-disabled={isDisabled}
                className={`btn btn-secondary d-inline-flex align-items-center justify-content-between ${isDisabled && 'disabled'}`}>
                <div {...(!isDisabled ? getRootProps() : {})}>
                  {!isDisabled && <input {...getInputProps()} />}
                  {btnText}
                </div>
              </div>
            </div>

            {value && Array.isArray(value) && !!value.length && (
              <FilePreviewList files={value} onChange={onChange} />
            )}

            {fileRejections &&
              Array.isArray(fileRejections) &&
              !!fileRejections?.length && (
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

/**
 * FilePreviewList Component
 *
 * Renders the list of uploaded files with sorting and delete functionality.
 *
 * @param {Object} props - The component props
 * @param {Array} props.files - The list of uploaded files
 * @param {Function} props.handleDelete - Handler to delete a file
 * @param {Function} props.handleFileSorting - Handler to sort files via drag-and-drop
 * @param {boolean} props.isMultiple - Whether multiple file uploads are allowed
 * @param {Function} props.onChange - Function to update the form value
 */
const FilePreviewList = ({ files, onChange }) => (
  <>
    {files && Array.isArray(files) && !!files.length && (
      <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-3 overflow-auto">
        <div className="d-flex flex-column gap-2">
          {files.map((file, index) => (
            <div key={index} className="d-flex gap-1">
              {file instanceof File && (
                <a
                  href={URL.createObjectURL(file)}
                  target="_blank"
                  rel="noreferrer">
                  {file.name}
                </a>
              )}

              {/* TODO: Need to update this  */}
              {typeof file == 'string' && (
                <a href={file} target="_blank" rel="noreferrer">
                  {getFileNameFromUrl(file)}
                </a>
              )}

              {/* Delete button */}
              <div
                className="bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
                role="button"
                onClick={() => onChange(files.filter((_, i) => i != index))}
                style={{
                  width: '1.7rem',
                  height: '1.7rem'
                }}>
                <i className="fa-solid fa-x"></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </>
);

