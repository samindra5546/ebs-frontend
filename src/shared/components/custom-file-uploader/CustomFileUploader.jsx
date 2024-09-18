import PropTypes from 'prop-types';
import { Fragment, memo, useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { toast } from 'react-toastify';

const defaultAcceptedFileTypes = [{ 'image/*': [] }, { 'image/svg': ['.svg'] }];

/**
 * TODO's:
 * 1. Improve drag-and-drop functionality for mobile devices.
 *    - Currently, HTML5 drag-and-drop is unreliable on mobile.
 *
 * 2. Fix validation logic:
 *    - maxFiles: Ensure it correctly limits the number of uploaded files.
 *    - maxSizeInMb: Properly enforce the file size limit.
 *    - isRequired: Add support for mandatory file upload fields.
 *
 * 3. Improve file type handling:
 *    - At the moment, the component does not correctly validate or manage file types.
 *
 * 4. General code cleanup:
 *    - Refactor the component to reduce complexity and improve readability where possible.
 *
 *
 */

/**
 * CustomFileUploader Component
 *
 * Handles file uploads with validation for maximum file size, file type, and file count.
 * Uses react-hook-form for controlled form handling and react-dropzone for drag-and-drop.
 *
 * @param {Object} props - The component props
 * @param {Object} props.control - The react-hook-form control object
 * @param {string} props.name - The name of the form field
 * @param {boolean} [props.disabled=false] - Whether the uploader is disabled
 * @param {boolean} [props.multiple=true] - Whether multiple files can be uploaded
 * @param {string} [props.btnText="Browse"] - The text for the uploader button
 * @param {number} [props.maxSizeInMb] - The maximum file size in MB
 * @param {number} [props.maxFiles] - The maximum number of files allowed
 * @param {Array} [props.acceptedFileTypes=defaultAcceptedFileTypes] - The accepted file types
 */
const CustomFileUploader = ({
  control,
  name,
  disabled = false,
  multiple = true,
  btnText = 'Browse',
  maxSizeInMb,
  maxFiles,
  acceptedFileTypes = defaultAcceptedFileTypes
}) => {
  const acceptFiles = Object.assign({}, ...acceptedFileTypes);

  /**
   * Deletes a file from the current list of uploaded files.
   *
   * @param {string} name - The name of the file to delete
   * @param {Array} files - The current list of uploaded files
   * @param {Function} handler - The form change handler
   */
  const handleDelete = (name, files, handler) => {
    handler(multiple ? files.filter((file) => file.name !== name) : null);
  };

  /**
   * Handles sorting of files via drag-and-drop.
   *
   * @param {Array} files - The current list of files
   * @param {number} fromIndex - The index of the dragged file
   * @param {number} toIndex - The index to drop the file into
   * @param {Function} handler - The form change handler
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
        const [rejectedPhotos, setRejectedPhotos] = useState([]);

        /**
         * Handles the drop event when files are selected or dragged into the uploader.
         *
         * @param {Array} acceptedFiles - The files accepted by the dropzone
         */
        const onDrop = useCallback(
          (acceptedFiles) => {
            const currentFiles = value || [];
            if (
              multiple &&
              currentFiles.length + acceptedFiles.length > maxFiles
            ) {
              toast.info(`You can only upload a maximum of ${maxFiles} files.`);
              return;
            }

            const newFiles = acceptedFiles.filter(
              (file) =>
                !currentFiles.some(
                  (storedFile) => storedFile.path === file.path
                )
            );

            onChange(multiple ? [...currentFiles, ...newFiles] : newFiles[0]);
          },
          [onChange, value, multiple, maxFiles]
        );

        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple,
          disabled,
          accept: acceptFiles,
          onDrop,
          ...(maxSizeInMb && { maxSize: maxSizeInMb * 1024 * 1024 }),
          ...(maxFiles && { maxFiles })
        });

        useEffect(() => {
          setRejectedPhotos(
            fileRejections
              ?.filter(
                (file) =>
                  !file.errors.find(
                    (error) =>
                      error.code === 'file-invalid-type' ||
                      error.code === 'too-many-files'
                  )
              )
              ?.map((file) => {
                const error = file.errors.find(
                  (err) => err.code === 'file-too-large'
                );
                const message = error?.message;
                const regex = /File is larger than (\d*) bytes/;
                const fileSize = message.match(regex)?.[1] / (1024 * 1024);

                const errors = file.errors.map((err) => {
                  if (err.code === 'file-too-large') {
                    return { ...err, message: `Max photo size ${fileSize}MB` };
                  } else {
                    return err;
                  }
                });

                return { ...file, errors };
              })
          );
        }, [fileRejections]);

        return (
          <Fragment>
            <div className="gap-lg-0 gap-3 justify-content-center align-items-center">
              <ImageInput
                value={value}
                multiple={multiple}
                disabled={disabled}
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                btnText={btnText}
              />
            </div>

            {value && (
              <FileList
                files={multiple ? value : [value]}
                handleDelete={(fileName) =>
                  handleDelete(fileName, value, onChange)
                }
                handleFileSorting={handleFileSorting}
                multiple={multiple}
                onChange={onChange}
              />
            )}

            {rejectedPhotos.length > 0 && (
              <RejectedPhotos
                rejectedPhotos={rejectedPhotos}
                setRejectedPhotos={setRejectedPhotos}
              />
            )}

            {error && <p className="text-danger m-0">{error.message}</p>}
          </Fragment>
        );
      }}
    />
  );
};

/**
 * ImageInput Component
 *
 * Renders the input field for uploading files.
 *
 * @param {Object} props - The component props
 * @param {Array} props.value - The current value of uploaded files
 * @param {boolean} props.multiple - Whether multiple files can be uploaded
 * @param {boolean} props.disabled - Whether the uploader is disabled
 * @param {Function} props.getRootProps - Dropzone root props function
 * @param {Function} props.getInputProps - Dropzone input props function
 * @param {string} props.btnText - The text for the uploader button
 */
const ImageInput = ({
  value,
  multiple,
  disabled,
  getRootProps,
  getInputProps,
  btnText
}) => (
  <div>
    <div
      className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative user-select-none"
      style={{
        backgroundColor: '#e9ecef',
        border: '1px solid #9568ff'
      }}>
      <span>
        {value
          ? multiple
            ? 'Chosen files'
            : value.path || value.name
          : 'Choose a file'}
      </span>

      <div
        {...(!disabled ? getRootProps() : {})}
        className={`position-absolute px-3 ${!disabled ? 'bg-secondary text-white' : 'bg-light text-muted'}`}
        style={{ top: 0, right: 0, bottom: 0 }}>
        {!disabled && <input {...getInputProps()} />}
        {btnText}
      </div>
    </div>
  </div>
);

/**
 * FileList Component
 *
 * Renders the list of uploaded files with sorting and delete functionality.
 *
 * @param {Object} props - The component props
 * @param {Array} props.files - The current list of uploaded files
 * @param {Function} props.handleDelete - The handler to delete a file
 * @param {Function} props.handleFileSorting - The handler to sort files via drag-and-drop
 * @param {boolean} props.multiple - Whether multiple files are allowed
 * @param {Function} props.onChange - The form change handler
 */
const FileList = ({
  files,
  handleDelete,
  handleFileSorting,
  multiple,
  onChange
}) => (
  <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-3 overflow-auto">
    <div className="d-flex align-items-center gap-3">
      {files.map((file, index) => (
        <MemoImageItem
          key={index}
          file={file}
          onDelete={() => handleDelete(file.name)}
          onDragStart={(event) =>
            event.dataTransfer.setData('dragIndex', index)
          }
          onDrop={(event) => {
            const dragIndex = event.dataTransfer.getData('dragIndex');
            handleFileSorting(files, dragIndex, index, onChange);
          }}
          multiple={multiple}
        />
      ))}
    </div>
  </div>
);

/**
 * RejectedPhotos Component
 *
 * Renders the list of rejected files with error messages.
 *
 * @param {Object} props - The component props
 * @param {Array} props.rejectedPhotos - The rejected files list
 * @param {Function} props.setRejectedPhotos - The handler to update rejected files
 */
const RejectedPhotos = ({ rejectedPhotos, setRejectedPhotos }) => (
  <div className="mt-3">
    <h3 className="text-danger h4">Rejected Photos</h3>
    <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-2 overflow-auto">
      <div className="d-flex align-items-center gap-3">
        {rejectedPhotos.map((rejectedPhoto, index) => (
          <div key={index}>
            <RejectedImageItem
              file={rejectedPhoto.file}
              handleDelete={() =>
                setRejectedPhotos(
                  rejectedPhotos.filter(
                    (photo) => photo.file.name !== rejectedPhoto.file.name
                  )
                )
              }
            />

            {rejectedPhoto.errors.map((error) => (
              <p
                key={error.code}
                className="text-danger m-0"
                style={{ fontSize: '0.8rem', width: '150px' }}>
                {error.message}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * ImageItem Component
 *
 * Renders a single uploaded image with delete and drag-and-drop functionality.
 *
 * @param {Object} props - The component props
 * @param {Object} props.file - The file object to display
 * @param {Function} props.onDelete - The handler to delete the file
 * @param {Function} props.onDragStart - The handler for starting drag-and-drop
 * @param {Function} props.onDrop - The handler for dropping the file in a new position
 */
const ImageItem = ({ file, onDelete, onDragStart, onDrop }) => (
  <div
    draggable={!!onDragStart}
    onDragStart={onDragStart}
    onDragOver={(e) => e.preventDefault()}
    onDrop={onDrop}
    className="position-relative border flex-shrink-0"
    style={{ height: '150px', width: '150px' }}>
    {/* Image preview */}
    <img
      src={typeof file === 'string' ? file : URL.createObjectURL(file)}
      alt="uploaded preview"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />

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

const MemoImageItem = memo(ImageItem);

const RejectedImageItem = ({ file, handleDelete }) => (
  <ImageItem file={file} onDelete={handleDelete} />
);

CustomFileUploader.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
  multiple: PropTypes.bool,
  btnText: PropTypes.string,
  maxFiles: PropTypes.number,
  maxSizeInMb: PropTypes.number,
  acceptedFileTypes: PropTypes.array
};

export default CustomFileUploader;

