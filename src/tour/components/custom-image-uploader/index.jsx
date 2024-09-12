import React from 'react';
import PropTypes from 'prop-types';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import FormLabel from './form-label';

/**
 * CustomImageUploader Component - A component for handling custom image uploads.
 *
 * @component
 * @example
 * Example usage:
 * <CustomImageUploader
 *   control={controlInstance}
 *   name="image"
 *   label="Upload Image"
 *   onImageChange={handleImageChange}
 *   onDelete={handleImageDelete}
 *   isMultiUpload={true}
 *   ... other props
 * />
 *
 * @param {Object}   props - The properties of the CustomImageUploader component.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {string}   props.name - The name of the input field.
 * @param {boolean}  [props.hideLabel] - Whether to hide the label.
 * @param {string}   [props.nestedKey] - The nested key for the input field.
 * @param {string}   [props.label] - The label for the input field.
 * @param {string}   [props.cardClass] - Additional class for the card container.
 * @param {string}   [props.cardSize] - Size of the card container.
 * @param {string}   [props.imageStyle] - Style for the uploaded image.
 * @param {Object}   [props.imageViewStyles] - Additional styles for the image view.
 * @param {boolean}  [props.inlineLabel=false] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isLabelCenter=false] - Whether to center the label with input field.
 * @param {boolean}  [props.isDisabled=false] - Whether the input is disabled.
 * @param {boolean}  [props.isLoading=false] - Whether the component is in a loading state.
 * @param {boolean}  [props.isMultiUpload=false] - Whether multiple files can be uploaded.
 * @param {boolean}  [props.isFullWidthViewArea=false] - Whether image view section full width or not.
 * @param {string}   [props.btnText='Browse'] - The text for the upload button.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {boolean}  [props.isDisableIndex=false] - Whether to disable the index.
 * @param {Function} [props.onAfterImageChange] - Callback function after image change.
 * @param {Function} [props.onImageChange] - Callback function when an image is changed.
 * @param {Function} [props.onDelete] - Callback function when an image is deleted.
 * @param {Function} [props.onDropGallery] - Callback function when an image is dragged.
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * This means justify-content-start
 * ```
 * @param {string}   [props.position='4/8'] - Position of the component (columns).
 *
 * - The position prop specifies the number of columns for label and input field,
 *   formatted as 'label-columns/input-columns'.
 *
 * - Default value is '4/8', meaning 4 columns for the label and 8 columns for the input field.
 *
 * Example:
 * ```js
 * position="3/9"
 * This means 3 columns for the label and 9 columns for the input field.
 * ```
 * @returns {JSX.Element} - React component representing the CustomImageUploader.
 */

const CustomImageUploader = ({
  control,
  name,
  hideLabel,
  nestedKey = '',
  label = '',
  cardClass = '',
  cardSize = '',
  imageStyle,
  imageViewStyles = {},
  inlineLabel = false,
  isLabelCenter = false,
  isDisabled = false,
  isLoading = false,
  isMultiUpload = false,
  btnText = 'Browse',
  isRequired = false,
  isDisableIndex = false,
  isFullWidthViewArea = false,
  onAfterImageChange,
  onImageChange,
  onDelete,
  onDropGallery,
  separator = 'between',
  position = '4/8', // 4 columns for label & 8 columns for field
  children,
  maxSizeInMb,
  canUpload,
  maxFiles
}) => {
  const selectorConditions = {};
  if (isDisableIndex) {
    selectorConditions.style = { zIndex: 0 };
  }

  const cardSizes = useMemo(
    () =>
      cardSize && typeof cardSize === 'string' ? cardSize.split('/') : null,
    [cardSize]
  );

  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const handleDelete = (file, index, files, nestedKey, handler) => {
    if (isMultiUpload) {
      handler(
        nestedKey
          ? {
              ...files,
              [nestedKey]:
                !index && 'path' in file
                  ? files?.[nestedKey]?.filter((f) => f.path != file.path) // this statement handles images that are uploaded using the upload button, since they do have path property in them
                  : files?.[nestedKey]?.filter((f, idx) => index != idx) // this statement handles images that are received from the API response, since they have no path property in them
            }
          : files?.filter((f) => f.path != file.path)
      );
    } else {
      const { [nestedKey]: _, ...rest } = files;
      handler(nestedKey ? rest : null);
    }
  };

  const handleDragStart = (index) => (event) => {
    event.dataTransfer.setData('index', index.toString());
  };

  const handleDrop = (dropIndex, files, key, handler) => (event) => {
    event.preventDefault();
    const dragIndex = event.dataTransfer.getData('index');

    if (dragIndex !== dropIndex) {
      const newFiles = key ? [...files[key]] : [...files];
      const draggedFile = newFiles[dragIndex];

      newFiles.splice(dragIndex, 1);
      newFiles.splice(dropIndex, 0, draggedFile);
      const updatedValue = key ? { ...files, [key]: newFiles } : newFiles;
      handler(updatedValue);

      onDropGallery && onDropGallery(updatedValue);
    }
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const onDrop = useCallback(
          (acceptedFiles) => {
            if (onImageChange) {
              onImageChange(isMultiUpload ? acceptedFiles : acceptedFiles[0]);
              return;
            }

            if (isMultiUpload) {
              const current = nestedKey ? value?.[nestedKey] : value;
              if (Array.isArray(current)) {
                const filteredFiles = acceptedFiles.filter(
                  (file) =>
                    current.findIndex(
                      (storedFile) => storedFile.path === file.path
                    ) === -1
                );
                onChange(
                  nestedKey
                    ? {
                        ...value,
                        [nestedKey]: [...value[nestedKey], ...filteredFiles]
                      }
                    : [...value, ...filteredFiles]
                );
              } else {
                onChange(
                  nestedKey
                    ? { ...value, [nestedKey]: acceptedFiles }
                    : acceptedFiles
                );
              }
            } else {
              onChange(
                nestedKey
                  ? { ...value, [nestedKey]: acceptedFiles[0] }
                  : acceptedFiles[0]
              );
            }

            onAfterImageChange &&
              onAfterImageChange(acceptedFiles, value, onChange);
          },
          [nestedKey, onImageChange, onAfterImageChange, onChange, value]
        );
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: true,
          multiple: isMultiUpload,
          disabled: isLoading || isDisabled || canUpload <= 0,
          noClick: isLoading || isDisabled || canUpload <= 0,
          accept: {
            'image/jpeg': [],
            'image/png': [],
            'image/webp': [],
            'image/svg': ['.svg']
          },
          onDrop,
          ...(maxSizeInMb ? { maxSize: maxSizeInMb * 1024 * 1024 } : {}),
          ...(canUpload >= 0 ? { maxFiles: canUpload } : {})
        });

        const [rejectedPhotos, setRejectedPhotos] = useState([]);
        const [rejectedFiles, setRejectedFiles] = useState([]);

        useEffect(() => {
          if (nestedKey) {
            // for image files
            setRejectedPhotos((prev) => ({
              ...prev,
              [nestedKey]: fileRejections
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
                  const fileSize = message.match(regex)[1] / (1024 * 1024);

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
            }));

            // for non image files
            setRejectedFiles((prev) => ({
              ...prev,
              [nestedKey]: fileRejections?.filter((file) =>
                // filters files that do have invalid-type error in them, meaning they are not image files
                file.errors.find((error) => error.code === 'file-invalid-type')
              )
            }));
          }
        }, [fileRejections]);

        return (
          <Fragment>
            <div
              className={`row gap-lg-0 gap-3 justify-content-${separator} ${
                isLabelCenter ? 'align-items-center' : ''
              }`}>
              {children ? (
                <Fragment>
                  <div className="col-lg-6">
                    {children?.props?.children?.[0]}
                  </div>
                  <div className="col-lg-6 row">
                    <ImageInput
                      value={value}
                      positionValue={positionValue}
                      label={label}
                      isRequired={isRequired}
                      isMultiUpload={isMultiUpload}
                      isLoading={isLoading}
                      isDisabled={isDisabled || canUpload <= 0}
                      inlineLabel={inlineLabel}
                      hideLabel={hideLabel}
                      getRootProps={getRootProps}
                      getInputProps={getInputProps}
                      btnText={btnText}
                    />
                  </div>
                </Fragment>
              ) : (
                <ImageInput
                  value={value}
                  positionValue={positionValue}
                  label={label}
                  isRequired={isRequired}
                  isMultiUpload={isMultiUpload}
                  isLoading={isLoading}
                  isDisabled={isDisabled || canUpload <= 0}
                  inlineLabel={inlineLabel}
                  hideLabel={hideLabel}
                  getRootProps={getRootProps}
                  getInputProps={getInputProps}
                  btnText={btnText}
                />
              )}
            </div>

            {children?.props?.children?.[1] && children?.props?.children?.[1]}

            <div className="row justify-content-end">
              <div
                className={
                  isFullWidthViewArea
                    ? 'col-lg-12'
                    : `col-lg-${positionValue[1]}`
                }>
                {isMultiUpload &&
                Array.isArray(nestedKey ? value?.[nestedKey] : value) ? (
                  <>
                    <div className="rt-scrollbar border rounded py-2 px-4">
                      <div
                        className="d-flex align-items-center gap-3"
                        style={{ ...imageViewStyles }}>
                        {(nestedKey ? value[nestedKey] : value).map(
                          (file, index) => (
                            <div className={cardClass} key={index}>
                              <MemoImageItem
                                file={file}
                                nestedKey={nestedKey}
                                handleDelete={handleDelete}
                                onChange={onChange}
                                onDelete={onDelete}
                                index={index}
                                value={value}
                                cardSizes={cardSizes}
                                imageStyle={imageStyle}
                                isMultiUpload={isMultiUpload}
                                handleDragStart={handleDragStart}
                                handleDrop={handleDrop}
                              />
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {rejectedPhotos?.[nestedKey]?.length > 0 && (
                      <>
                        <h4 className="text-danger mt-4">Rejected Photos</h4>
                        <div className="rt-scrollbar border rounded py-2 px-4">
                          <div
                            className="d-flex align-items-center gap-3"
                            style={{ ...imageViewStyles }}>
                            {rejectedPhotos?.[nestedKey]?.map((file, index) => (
                              <div className={cardClass} key={index}>
                                <MemoImageItem
                                  file={file.file}
                                  hideDelete
                                  cardSizes={cardSizes}
                                  imageStyle={imageStyle}
                                  isMultiUpload={isMultiUpload}
                                />
                                {file.errors?.map((error) => (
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
                      </>
                    )}

                    {rejectedFiles?.[nestedKey]?.length > 0 && (
                      <>
                        <h4 className="text-danger mt-4">Rejected Files</h4>
                        <div className="border rounded py-2 px-4">
                          {rejectedFiles?.[nestedKey]?.map((file, index) => (
                            <div
                              className={
                                cardClass + 'fw-bold d-flex align-items-center'
                              }
                              key={index}>
                              <p
                                className="mb-0"
                                style={{ minWidth: '1.5rem' }}>
                                {index + 1}.
                              </p>
                              {file?.file?.name}
                            </div>
                          ))}
                          <p
                            className="mb-0 text-danger"
                            style={{ fontSize: '0.8rem' }}>
                            Accepted file formats are jpeg, png, webp, and svg.
                          </p>
                        </div>
                      </>
                    )}
                  </>
                ) : !isMultiUpload &&
                  !!(nestedKey ? value?.[nestedKey] : value) ? (
                  <MemoImageItem
                    file={nestedKey ? value[nestedKey] : value}
                    value={value}
                    nestedKey={nestedKey}
                    handleDelete={handleDelete}
                    onChange={onChange}
                    onDelete={onDelete}
                    cardSizes={cardSizes}
                    imageStyle={imageStyle}
                    isMultiUpload={isMultiUpload}
                  />
                ) : null}

                {fileRejections.find((file) =>
                  file.errors.find((error) => error.code === 'too-many-files')
                ) && (
                  <p className="text-danger m-0 mt-3 ps-1">
                    <i className="fa-solid fa-circle-info"></i> Can not use
                    total{' '}
                    {nestedKey
                      ? value?.[nestedKey]?.length + fileRejections.length
                      : value?.length + fileRejections.length}{' '}
                    images. Limit is {maxFiles}.
                  </p>
                )}

                {!!error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            </div>
          </Fragment>
        );
      }}
    />
  );
};

const ImageInput = ({
  hideLabel,
  inlineLabel,
  positionValue,
  label,
  isRequired,
  value,
  isMultiUpload,
  isDisabled,
  isLoading,
  getRootProps,
  getInputProps,
  btnText
}) => {
  return (
    <Fragment>
      {!hideLabel && (
        <div
          className={
            inlineLabel ? `col-lg-${positionValue[0]} pt-1` : 'col-lg-12 mb-2'
          }>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <div
          className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative user-select-none"
          style={{
            backgroundColor: '#e9ecef',
            border: '1px solid #9568ff'
          }}>
          <span className="user-select-none">
            {value && !isMultiUpload
              ? typeof value === 'string'
                ? value
                : value?.path
              : isMultiUpload
                ? 'Chose the files'
                : 'Choose a File'}
          </span>
          <div
            {...(!isDisabled || !isLoading ? getRootProps() : {})}
            {...(!isDisabled || !isLoading ? { role: 'button' } : {})}
            className={`position-absolute px-3 ${
              !isDisabled && !isLoading
                ? 'bg-secondary text-white'
                : 'bg-light text-muted'
            }`}
            style={{ top: 0, right: 0, bottom: 0 }}>
            {(!isDisabled || !isLoading) && <input {...getInputProps()} />}
            {btnText}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

const ImageItem = ({
  file,
  nestedKey,
  onDelete,
  handleDelete,
  handleDragStart,
  handleDrop,
  onChange,
  index = 0,
  value = null,
  cardSizes,
  imageStyle = {},
  isMultiUpload,
  hideDelete = false // hideDelete is introduced to hide the delete button where it it not needed (Example: for rejected files)
}) => {
  console.log(file);
  return (
    <div
      key={file?.path}
      draggable={isMultiUpload}
      onDragStart={handleDragStart && handleDragStart(index)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop && handleDrop(index, value, nestedKey, onChange)}
      className="position-relative border c-pointer"
      style={{
        height: cardSizes && Array.isArray(cardSizes) ? cardSizes[1] : '150px',
        width: cardSizes && Array.isArray(cardSizes) ? cardSizes[0] : '150px'
      }}>
      <img
        style={{
          width: isMultiUpload ? '100%' : 'auto',
          maxWidth: !isMultiUpload ? '100%' : 'unset',
          height: '100%',
          objectFit: isMultiUpload ? 'cover' : 'auto',
          objectPosition: 'center'
          // ...imageStyle
        }}
        src={
          !!file && typeof file === 'string' ? file : URL.createObjectURL(file)
        }
      />
      {!hideDelete && (
        <div
          className="position-absolute bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
          role="button"
          onClick={() =>
            onDelete
              ? onDelete(file, index, value, nestedKey, onChange)
              : handleDelete(file, index, value, nestedKey, onChange)
          }
          style={{
            width: '1.7rem',
            height: '1.7rem',
            top: '-0.7rem',
            right: '-0.7rem',
            zIndex: '1',
            fontSize: '0.8rem'
          }}>
          <i className="fa-solid fa-x"></i>
        </div>
      )}
    </div>
  );
};

const MemoImageItem = memo(ImageItem);

export default CustomImageUploader;

// prettier-ignore
CustomImageUploader.propTypes = {
  control           : PropTypes.object.isRequired,
  name              : PropTypes.string.isRequired,
  hideLabel         : PropTypes.bool,
  nestedKey         : PropTypes.string,
  label             : PropTypes.string,
  cardClass         : PropTypes.string,
  cardSize          : PropTypes.string,
  imageStyle        : PropTypes.string,
  imageViewStyles   : PropTypes.object,
  inlineLabel       : PropTypes.bool,
  isDisabled        : PropTypes.bool,
  isLoading         : PropTypes.bool,
  isMultiUpload     : PropTypes.bool,
  btnText           : PropTypes.string,
  isRequired        : PropTypes.bool,
  isDisableIndex    : PropTypes.bool,
  onAfterImageChange: PropTypes.func,
  onImageChange     : PropTypes.func,
  onDelete          : PropTypes.func,
  separator         : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  position          : PropTypes.string
};

