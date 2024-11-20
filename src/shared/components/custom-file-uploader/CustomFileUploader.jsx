import PropTypes from 'prop-types';
import { Fragment, memo, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';

/**
 * TODO's:
 * 1. Improve drag-and-drop functionality for mobile devices.
 *    - HTML5 drag-and-drop is currently unreliable on mobile.
 *
 * 2. Fix validation logic:
 *    - maxFiles: Ensure proper limitation on the number of uploaded files.
 *    - maxSizeInMb: Correctly enforce the file size limit.
 *    - isRequired: Add support for mandatory file uploads.
 *
 * 3. General cleanup:
 *    - Refactor to reduce complexity and improve readability.
 *
 * 4. Image doesn't update/save properly
 *
 */

/**
 * CustomFileUploader Component
 *
 * This component provides file upload functionality with validation for file size, file type, and file count.
 * It integrates `react-hook-form` for controlled form handling and `react-dropzone` for drag-and-drop support.
 *
 * @param {Object} props - Component props
 * @param {Object} props.control - `react-hook-form` control object
 * @param {string} props.name - Form field name
 * @param {boolean} [props.isDisabled=false] - Disables the uploader if true
 * @param {boolean} [props.isMultiple=true] - Allows multiple file uploads if true
 * @param {string} [props.btnText="Browse"] - Text for the upload button
 * @param {number} [props.maxSizeInMb] - Maximum allowed file size in MB
 * @param {number} [props.maxFiles] - Maximum number of files allowed
 * @param {Array} [props.acceptedFileTypes=defaultAcceptedFileTypes] - Allowed file types
 */
const CustomFileUploader = ({
  control,
  name,
  label,
  isRequired,
  isDisabled = false,
  isMultiple = true,
  btnText = 'Browse',
  maxSizeInMb,
  maxFiles,
  acceptedFileTypes
}) => {
  /**
   * Deletes a file from the uploaded list.
   *
   * @param {string|File} file - File to be deleted
   * @param {Array} files - List of uploaded files
   * @param {Function} handler - Updates the form value
   */
  const handleDelete = (file, files, handler) => {
    const updatedFiles = files?.filter((mainFile) => {
      if (mainFile instanceof File) {
        return mainFile.path !== file.path;
      }
      return mainFile !== file;
    });

    handler(isMultiple ? updatedFiles : null);
  };

  /**
   * Handles file sorting when files are dragged and dropped within the list.
   *
   * @param {Array} files - The current list of files
   * @param {number} fromIndex - The index of the dragged file
   * @param {number} toIndex - The index where the file is dropped
   * @param {Function} handler - The function to update the form value
   */
  const handleFileSorting = (files, fromIndex, toIndex, handler) => {
    if (fromIndex === toIndex) return;
    const updatedFiles = [...files];
    const [movedFile] = updatedFiles.splice(fromIndex, 1);
    updatedFiles.splice(toIndex, 0, movedFile);
    handler(updatedFiles);
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple: isMultiple,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              // Ensure `value` is handled properly as an array
              const existingFiles = Array.isArray(value) ? value : [];

              // Filter out files that are already in the `existingFiles` array
              const newFiles = acceptedFiles.filter((file) => {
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
              });

              // Map the new files if needed
              const mappedNewFiles = newFiles.map((newFile) => newFile);

              // Update the value based on `isMultiple`
              onChange(
                isMultiple
                  ? [...existingFiles, ...mappedNewFiles]
                  : mappedNewFiles[0]
              );
            },
            [value, onChange]
          ),
          maxSize: maxSizeInMb ? maxSizeInMb * 1024 * 1024 : Infinity,
          maxFiles: maxFiles || 0
        });

        return (
          <Fragment>
            {/* Single  with preview  */}
            {!isMultiple && (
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
                    {/* Image preview  */}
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
            )}

            {/* Multiple  */}
            {isMultiple && (
              <div className="gap-lg-0 gap-3 justify-content-center align-items-center">
                <ImageInput
                  isDisabled={isDisabled}
                  getRootProps={getRootProps}
                  getInputProps={getInputProps}
                  btnText={btnText}
                  label={label}
                  isRequired={isRequired}
                />
              </div>
            )}

            {value && isMultiple && (
              <FileList
                files={value}
                handleDelete={handleDelete}
                handleFileSorting={handleFileSorting}
                onChange={onChange}
              />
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
};

/**
 * ImageInput Component
 *
 * Renders the file input field with a button for browsing files.
 *
 * @param {Object} props - The component props
 * @param {Array} props.value - The current list of uploaded files
 * @param {boolean} props.isMultiple - Whether multiple files can be uploaded
 * @param {boolean} props.isDisabled - Whether the uploader is disabled
 * @param {Function} props.getRootProps - Dropzone root props
 * @param {Function} props.getInputProps - Dropzone input props
 * @param {string} props.btnText - The text displayed on the uploader button
 */
const ImageInput = ({
  isDisabled,
  getRootProps,
  getInputProps,
  btnText,
  label,
  isRequired
}) => {
  return (
    <div className="row">
      <div className="col-lg-6">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {label && (
            <p
              style={{
                fontSize: '1.25rem',
                fontWeight: 500,
                color: '#000',
                margin: 0
              }}>
              {label}
              {isRequired && <span className="text-danger"> *</span>}
            </p>
          )}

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
  );
};

/**
 * FileList Component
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
const FileList = ({ files, handleDelete, handleFileSorting, onChange }) => (
  <>
    {files && !!files?.length && (
      <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-3 overflow-auto">
        <div className="d-flex align-items-center gap-3">
          {files.map((file, index) => (
            <MemoImageItem
              key={index}
              file={file}
              onDelete={() => handleDelete(file, files, onChange)}
              onDragStart={(event) =>
                event.dataTransfer.setData('dragIndex', index)
              }
              onDrop={(event) => {
                const dragIndex = event.dataTransfer.getData('dragIndex');
                handleFileSorting(files, dragIndex, index, onChange);
              }}
            />
          ))}
        </div>
      </div>
    )}
  </>
);

/**
 * ImageItem Component
 *
 * Displays a single uploaded image with delete and drag-and-drop functionality.
 *
 * @param {Object} props - The component props
 * @param {Object} props.file - The file object
 * @param {Function} props.onDelete - Handler to delete the file
 * @param {Function} props.onDragStart - Handler for starting drag-and-drop
 * @param {Function} props.onDrop - Handler for dropping the file in a new position
 */
const ImageItem = ({ file, onDelete, onDragStart, onDrop }) => {
  return (
    <div
      draggable={!!onDragStart}
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className="position-relative border flex-shrink-0"
      style={{ height: '150px', width: '150px' }}>
      {/* Image preview */}
      {file instanceof File && (
        <img
          src={URL.createObjectURL(file)}
          alt="uploaded preview"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onLoad={(e) => {
            URL.revokeObjectURL(e.target.src);
          }}
        />
      )}

      {typeof file == 'string' && (
        <img
          src={file}
          alt="uploaded preview"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}

      {/* Delete button */}
      <div
        className="position-absolute bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
        role="button"
        onClick={onDelete}
        style={{
          width: '1.7rem',
          height: '1.7rem',
          top: '-0.7rem',
          right: '-0.7rem'
        }}>
        <i className="fa-solid fa-x"></i>
      </div>
    </div>
  );
};

const MemoImageItem = memo(ImageItem);

CustomFileUploader.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  isDisabled: PropTypes.bool,
  isRequired: PropTypes.bool,
  isMultiple: PropTypes.bool,
  btnText: PropTypes.string,
  maxFiles: PropTypes.number,
  maxSizeInMb: PropTypes.number,
  acceptedFileTypes: PropTypes.object
};

export default CustomFileUploader;

