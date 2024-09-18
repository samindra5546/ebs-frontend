import PropTypes from 'prop-types';
import { Fragment, memo, useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';

const defaultAcceptedFileTypes = [{ 'image/*': [] }, { 'image/svg': ['.svg'] }];

const CustomFileUploader = ({
  control,
  name,
  disabled = false,
  multiple = true,
  btnText = 'Browse',
  isRequired = false,
  maxSizeInMb,
  maxFiles,
  acceptedFileTypes = defaultAcceptedFileTypes
}) => {
  // Merge array of objects into a single object
  const acceptFiles = acceptedFileTypes.reduce((acc, curr) => {
    return { ...acc, ...curr };
  }, {});

  const handleDelete = (name, files, handler) => {
    if (multiple) {
      handler(files.filter((file) => file.name !== name));
    } else {
      handler(null);
    }
  };

  const handleDragStart = (index) => (event) => {
    event.dataTransfer.setData('index', index.toString());
  };

  const handleDrop = (dropIndex, files, handler) => (event) => {
    event.preventDefault();
    const dragIndex = event.dataTransfer.getData('index');

    if (dragIndex !== dropIndex) {
      const newFiles = [...files];
      const draggedFile = newFiles[dragIndex];

      newFiles.splice(dragIndex, 1);
      newFiles.splice(dropIndex, 0, draggedFile);
      handler(newFiles);
    }
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const [rejectedPhotos, setRejectedPhotos] = useState([]);

        const onDrop = useCallback(
          (acceptedFiles) => {
            if (multiple) {
              const current = value || [];
              if (current.length + acceptedFiles.length > maxFiles) {
                alert(`You can only upload a maximum of ${maxFiles} files.`);
                return;
              }
              const filteredFiles = acceptedFiles.filter(
                (file) =>
                  current.findIndex(
                    (storedFile) => storedFile.path === file.path
                  ) === -1
              );
              onChange([...current, ...filteredFiles]);
            } else {
              if (acceptedFiles.length > 0) {
                onChange(acceptedFiles[0]);
              }
            }
          },
          [onChange, value, multiple, maxFiles]
        );

        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple: multiple,
          disabled: disabled,
          noClick: disabled,
          accept: acceptFiles,
          onDrop,
          ...(maxSizeInMb ? { maxSize: maxSizeInMb * 1024 * 1024 } : {}),
          ...(maxFiles ? { maxFiles } : {})
        });

        console.log('fileRejections', fileRejections);

        useEffect(() => {
          // for image files
          setRejectedPhotos(
            fileRejections
              ?.filter(
                (file) =>
                  // filters files that don't have invalid-type error in them, meaning they are image files
                  !file.errors.find(
                    (error) =>
                      error.code === 'file-invalid-type' ||
                      error.code === 'too-many-files'
                  )
              )
              ?.map((file) => {
                // this map converts the file-size error message to a suitable form
                const error = file.errors.find(
                  (err) => err.code === 'file-too-large'
                );

                const message = error?.message;
                const regex = /File is larger than (\d*) bytes/;
                const fileSize = message.match(regex)?.[1] / (1024 * 1024);

                const errors = file.errors.map((err) => {
                  if (err.code === 'file-too-large') {
                    return {
                      ...err,
                      message: `Max photo size ${fileSize}MB`
                    };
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
            <div className="row gap-lg-0 gap-3 justify-content-center align-items-center">
              <ImageInput
                value={value}
                isRequired={isRequired}
                multiple={multiple}
                disabled={disabled}
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                btnText={btnText}
              />
            </div>

            {value && (
              <div className="row justify-content-end">
                <div className="col-lg-12">
                  <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-3 overflow-auto">
                    {/* Multiple  */}
                    {multiple && Array.isArray(value) && !!value.length && (
                      <div className="d-flex align-items-center gap-3">
                        {value.map((file, index) => (
                          <div key={index}>
                            <MemoImageItem
                              file={file}
                              handleDelete={handleDelete}
                              onChange={onChange}
                              index={index}
                              value={value}
                              multiple={multiple}
                              handleDragStart={handleDragStart}
                              handleDrop={handleDrop}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Single  */}
                    {!multiple && (
                      <MemoImageItem
                        file={value}
                        handleDelete={handleDelete}
                        onChange={onChange}
                        index={0}
                        value={value}
                        multiple={false}
                        handleDragStart={handleDragStart}
                        handleDrop={handleDrop}
                      />
                    )}
                  </div>

                  {rejectedPhotos && !!rejectedPhotos.length && (
                    <div className="mt-3">
                      <h3 className="text-danger h4">Rejected Photos</h3>

                      <div className="rt-scrollbar border rounded py-2 px-4 pt-4 mt-2 overflow-auto">
                        <div className="d-flex align-items-center gap-3">
                          {rejectedPhotos.map((rejectedPhoto, index) => (
                            <div key={index}>
                              <RejectedImageItem
                                file={rejectedPhoto.file}
                                handleDelete={() => {
                                  setRejectedPhotos(
                                    rejectedPhotos.filter(
                                      (photo) =>
                                        photo.file.name !==
                                        rejectedPhoto.file.name
                                    )
                                  );
                                }}
                              />
                              {rejectedPhoto.errors?.map((error) => (
                                <p
                                  key={error.code}
                                  style={{
                                    width: '150px',
                                    fontSize: '0.8rem'
                                  }}
                                  className="text-danger m-0">
                                  {error?.message}
                                </p>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {fileRejections.find((file) =>
                    file.errors.find((error) => error.code === 'too-many-files')
                  ) && (
                    <p className="text-danger m-0 mt-3 ps-1">
                      <i className="fa-solid fa-circle-info"></i> Can not use
                      total {value?.length + fileRejections.length} images.
                      Limit is {maxFiles}.
                    </p>
                  )}

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </div>
              </div>
            )}
          </Fragment>
        );
      }}
    />
  );
};

const ImageInput = ({
  value,
  multiple,
  disabled,
  getRootProps,
  getInputProps,
  btnText
}) => {
  return (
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
              : value.path || value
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
};

const ImageItem = ({
  file,
  handleDelete,
  handleDragStart,
  handleDrop,
  onChange,
  index = 0,
  value = null,
  multiple
}) => {
  return (
    <div
      draggable={multiple}
      onDragStart={handleDragStart && handleDragStart(index)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop && handleDrop(index, value, onChange)}
      className="position-relative border"
      style={{ height: '150px', width: '150px' }}>
      <img
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        src={typeof file === 'string' ? file : URL.createObjectURL(file)}
        alt="uploaded preview"
      />
      <div
        className="position-absolute bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
        role="button"
        onClick={() => handleDelete(file.name, value, onChange)}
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

const RejectedImageItem = ({ file, handleDelete }) => {
  return (
    <div
      className="position-relative border"
      style={{ height: '150px', width: '150px' }}>
      <img
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        src={typeof file === 'string' ? file : URL.createObjectURL(file)}
        alt="uploaded preview"
      />
      <div
        className="position-absolute bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
        role="button"
        onClick={handleDelete}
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

CustomFileUploader.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  disabled: PropTypes.bool,
  multiple: PropTypes.bool,
  btnText: PropTypes.string,
  // TODO: Need to work for this
  required: PropTypes.bool,
  maxFiles: PropTypes.number,
  maxSizeInMb: PropTypes.number
};

export default CustomFileUploader;

