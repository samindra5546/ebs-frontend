import { useCallback } from 'react';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from '../common/FileRejectionList';
import { bytesToMb, getFileNameFromUrl, mbToBytes } from '../common/utils';

/**
 * TODO's:
 * 1. Improve drag-and-drop functionality for mobile devices.
 *    - HTML5 drag-and-drop is currently unreliable on mobile.
 */

/**
 * MultipleImageUploader Component
 *
 * Provides a drag-and-drop or button-based file uploader with validations for file size, type, and count.
 * Integrates `react-hook-form` for controlled form state and `react-dropzone` for file management.
 *
 * @param {Object} props - Component props
 * @param {Object} props.control - `react-hook-form` control object for managing field state
 * @param {string} props.name - Name of the form field
 * @param {boolean} [props.isDisabled=false] - If true, disables the uploader
 * @param {string} [props.btnText="Browse"] - Label for the upload button
 * @param {string} [props.btnClassName=""] - Classnames to modify the upload button
 * @param {number} [props.maxSizeInMb] - Maximum file size allowed (in MB)
 * @param {number} [props.maxFiles] - Maximum number of files that can be uploaded
 * @param {Array} [props.acceptedFileTypes] - Array of acceptable file MIME types
 */
export function MultipleImageUploader({
  control,
  name,
  label,
  isRequired,
  isDisabled = false,
  btnText = 'Browse',
  btnClassName = '',
  maxSizeInMb,
  maxFiles,
  acceptedFileTypes
}) {
  /**
   * Handles reordering of files during drag-and-drop operations.
   *
   * @param {Array} files - Current list of uploaded files
   * @param {number} fromIndex - Original index of the dragged file
   * @param {number} toIndex - Target index for the dropped file
   * @param {Function} handler - Function to update the form field value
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
          multiple: true,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              const existingFiles = Array.isArray(value) ? value : [];
              const newFiles = acceptedFiles?.filter(
                (file) =>
                  !existingFiles.some((storedFile) =>
                    typeof storedFile === 'string'
                      ? storedFile === file
                      : storedFile instanceof File &&
                        storedFile.path === file.path
                  )
              );
              onChange([...existingFiles, ...newFiles]);
            },
            [value, onChange]
          ),
          maxSize: maxSizeInMb ? mbToBytes(maxSizeInMb) : Infinity,
          maxFiles: maxFiles || 0
        });

        return (
          <div className="multiple-image-uploader">
            <div className="image-uploader-area">
              {/* Label */}
              {label && (
                <p className="uploader-label">
                  {label}
                  {isRequired && <span className="text-danger"> *</span>}
                </p>
              )}

              {/* Upload button */}
              <div
                role="button"
                aria-disabled={isDisabled}
                className={`multiple-image-uploader-button ${
                  isDisabled ? 'disabled' : ''
                } ${btnClassName}`}
                {...(!isDisabled ? getRootProps() : {})}>
                <div>
                  {!isDisabled && <input {...getInputProps()} />}
                  {btnText}
                </div>
              </div>
            </div>

            {/* Preview of uploaded files */}
            {value && Array.isArray(value) && value.length > 0 && (
              <div className="multiple-image-preview-area">
                <div className="multiple-image-preview-list">
                  {value.map((file, index) => (
                    <ImagePreviewItem
                      key={index}
                      file={file}
                      onDelete={() =>
                        onChange(value.filter((_, idx) => idx !== index))
                      }
                      onDragStart={(event) =>
                        event.dataTransfer.setData('dragIndex', index)
                      }
                      onDrop={(event) => {
                        const dragIndex =
                          event.dataTransfer.getData('dragIndex');
                        handleFileSorting(value, dragIndex, index, onChange);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* File rejection messages */}
            <FileRejectionList fileRejections={fileRejections} />

            {/* Error message */}
            {error && <p className="error-message">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

/**
 * ImagePreviewItem Component
 *
 * Renders an individual preview item for an uploaded file, with support for drag-and-drop reordering and file deletion.
 *
 * @param {Object} props - Component props
 * @param {File|string} props.file - Uploaded file (File object or file path string)
 * @param {Function} props.onDelete - Callback for deleting the file
 * @param {Function} [props.onDragStart] - Callback triggered when drag starts
 * @param {Function} [props.onDrop] - Callback triggered when file is dropped
 */
const ImagePreviewItem = ({ file, onDelete, onDragStart, onDrop }) => (
  <div
    draggable={!!onDragStart}
    onDragStart={onDragStart}
    onDragOver={(e) => e.preventDefault()}
    onDrop={onDrop}
    className="multiple-image-preview-item">
    <OverlayTrigger
      placement="bottom"
      delay={{ show: 250, hide: 400 }}
      overlay={
        <Tooltip className="file-preview-tooltip">
          <p className="file-name">
            Name: {file instanceof File ? file.name : getFileNameFromUrl(file)}
          </p>
          {file instanceof File && (
            <p className="file-size"> Size: {bytesToMb(file.size)}MB</p>
          )}
        </Tooltip>
      }>
      <i className="info-icon fa-solid fa-info"></i>
    </OverlayTrigger>

    {/* Image preview */}
    {file instanceof File && (
      <img
        src={URL.createObjectURL(file)}
        alt="Uploaded file preview"
        onLoad={(e) => URL.revokeObjectURL(e.target.src)}
      />
    )}
    {typeof file === 'string' && <img src={file} alt="Uploaded file preview" />}

    {/* Delete button */}
    <button
      type="button"
      className="uploader-preview-close-button"
      onClick={onDelete}>
      <i className="fa-solid fa-xmark"></i>
    </button>
  </div>
);

