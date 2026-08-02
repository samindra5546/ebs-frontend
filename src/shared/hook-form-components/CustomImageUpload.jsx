import PropTypes from 'prop-types';
import { Fragment, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';

/**
 * CustomImageUpload Component - A component for handling custom image uploads.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomImageUpload
 *   control={controlInstance}
 *   name="image"
 *   label="Upload Image"
 *   onImageChange={handleImageChange}
 *   onDelete={handleImageDelete}
 *   isMultiUpload={true}
 *   // ... other props
 * />
 *
 * @param {Object}   props - The properties of the CustomImageUpload component.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {string}   props.name - The name of the input field.
 * @param {boolean}  [props.hideLabel] - Whether to hide the label.
 * @param {string}   [props.nestedKey] - The nested key for the input field.
 * @param {string}   [props.label] - The label for the input field.
 * @param {string}   [props.cardClass] - Additional class for the card container.
 * @param {string}   [props.cardSize] - Size of the card container.
 * @param {string}   [props.imageStyle] - Style for the uploaded image.
 * @param {Object}   [props.imageViewStyles] - Additional styles for the image view.
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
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
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * // This means justify-content-start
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
 * // This means 3 columns for the label and 9 columns for the input field.
 * ```
 * @returns {JSX.Element} - React component representing the CustomImageUpload.
 */

const CustomImageUpload = ({
  control,
  name,
  hideLabel,
  nestedKey = '',
  label = '',
  cardClass = '',
  cardSize = '',
  imageStyle,
  imageViewStyles = {},
  inlineLabel = true,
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
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
}) => {
  const acceptedFileTypes = ['image/jpeg', 'image/jpg', 'image/png'];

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

  const handleDelete = (file, index, files, handler) => {
    if (isMultiUpload) {
      handler(files?.filter((f) => f.path != file.path));
    } else {
      handler(null);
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
        const { getRootProps, getInputProps } = useDropzone({
          noDrag: true,
          multiple: isMultiUpload,
          disabled: isLoading || isDisabled,
          noClick: isLoading || isDisabled,
          // Project-wide allowlist - svg/webp removed, see
          // src/constants/allowedFileTypes.js (svg is a stored-XSS vector).
          accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png']
          },
          onDrop
        });
        return (
          <Fragment>
            <div
              className={`row justify-content-${separator} ${
                isLabelCenter ? 'align-items-center' : ''
              }`}>
              {!hideLabel && (
                <div
                  className={
                    inlineLabel
                      ? `col-lg-${positionValue[0]} pt-1`
                      : 'col-lg-12'
                  }>
                  <FormLabel title={label} id={name} required={isRequired} />
                </div>
              )}
              <div
                className={
                  inlineLabel && !hideLabel
                    ? `col-lg-${positionValue[1]}`
                    : 'col-lg-12'
                }>
                <div
                  className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative user-select-none"
                  style={{
                    backgroundColor: '#e9ecef',
                    border: '1px solid #9568ff'
                  }}>
                  <span className="user-select-none">
                    {value && !isMultiUpload
                      ? value?.path
                      : isMultiUpload
                      ? 'Chose the files'
                      : 'Choose a File'}
                  </span>
                  <div
                    {...(!isDisabled || !isLoading ? getRootProps() : {})}
                    {...(!isDisabled || !isLoading ? { role: 'button' } : {})}
                    className={`position-absolute px-3 ${
                      !isDisabled && !isLoading
                        ? 'bg-primary text-white'
                        : 'bg-light text-muted'
                    }`}
                    style={{ top: 0, right: 0, bottom: 0 }}>
                    {(!isDisabled || !isLoading) && (
                      <input {...getInputProps()} />
                    )}
                    {btnText}
                  </div>
                </div>
              </div>
            </div>
            <div className="row justify-content-end">
              <div
                className={`col-lg-${
                  isFullWidthViewArea ? 12 : positionValue[1]
                }`}>
                {isMultiUpload &&
                Array.isArray(nestedKey ? value?.[nestedKey] : value) ? (
                  <div
                    className="row rt-scrollbar"
                    style={{ ...imageViewStyles }}>
                    {(nestedKey ? value[nestedKey] : value).map(
                      (file, index) => (
                        <div
                          className={cardClass || 'col-lg-4 g-2 gy-4'}
                          key={index}>
                          <ImageItem
                            file={file}
                            handleDelete={handleDelete}
                            onChange={onChange}
                            onDelete={onDelete}
                            index={index}
                            value={value}
                            cardSizes={cardSizes}
                            imageStyle={imageStyle}
                            isMultiUpload={isMultiUpload}
                          />
                        </div>
                      )
                    )}
                  </div>
                ) : !isMultiUpload &&
                  !!(nestedKey ? value?.[nestedKey] : value) ? (
                  <ImageItem
                    file={nestedKey ? value[nestedKey] : value}
                    handleDelete={handleDelete}
                    onChange={onChange}
                    onDelete={onDelete}
                    cardSizes={cardSizes}
                    imageStyle={imageStyle}
                    isMultiUpload={isMultiUpload}
                  />
                ) : null}
                {!!error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            </div>
          </Fragment>
        );
      }}
    />
  );
};

const ImageItem = ({
  file,
  onDelete,
  handleDelete,
  onChange,
  index = 0,
  value = null,
  cardSizes,
  imageStyle = {},
  isMultiUpload
}) => {
  return (
    <div
      key={file?.path}
      className="position-relative border"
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
          objectPosition: 'center',
          ...imageStyle
        }}
        src={URL.createObjectURL(file)}
      />
      <div
        className="position-absolute bg-danger text-white rounded-circle d-flex justify-content-center align-items-center"
        role="button"
        onClick={() =>
          onDelete
            ? onDelete(file, index, value, onChange)
            : handleDelete(file, index, value, onChange)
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
    </div>
  );
};

export default CustomImageUpload;

// prettier-ignore
CustomImageUpload.propTypes = {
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

