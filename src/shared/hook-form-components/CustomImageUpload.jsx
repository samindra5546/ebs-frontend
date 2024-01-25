import { Fragment, useCallback, useMemo, useState } from 'react';
import FormLabel from '../components/FormLabel';
import { Controller } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';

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
  isDisabled = false,
  isLoading = false,
  isMultiUpload = false,
  btnText = 'Browse',
  isRequired = false,
  isDisableIndex = false,
  onAfterImageChange,
  onImageChange,
  onDelete,
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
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

  const handleDelete = (file, index, files, handler) => {
    if (isMultiUpload) {
      handler(files?.filter((f) => f.path != file.path));
    } else {
      handler(null);
    }
  };

  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, value }, fieldState: { error } }) => {
            const onDrop = useCallback(
              (acceptedFiles) => {
                if (onImageChange) {
                  onImageChange(
                    isMultiUpload ? acceptedFiles : acceptedFiles[0]
                  );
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
                    onChange(acceptedFiles);
                  }
                } else {
                  onChange(acceptedFiles[0]);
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
              onDrop
            });
            return (
              <Fragment>
                <div className="form-group mb-3 row">
                  <div className="col-12">
                    <div
                      className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative user-select-none"
                      style={{
                        backgroundColor: '#e9ecef',
                        border: '1px solid #9568ff'
                      }}>
                      <span className="user-select-none">
                        {isMultiUpload ? 'Chose the files' : 'Choose a File'}
                      </span>
                      <div
                        {...(!isDisabled || !isLoading ? getRootProps() : {})}
                        {...(!isDisabled || !isLoading
                          ? { role: 'button' }
                          : {})}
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

                {isMultiUpload && Array.isArray(value) && value?.length > 0 ? (
                  <div
                    className="row rt-scrollbar"
                    style={{ ...imageViewStyles }}>
                    {value.map((file, index) => (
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
                    ))}
                  </div>
                ) : !isMultiUpload && value && !Array.isArray(value) ? (
                  <ImageItem
                    file={value}
                    handleDelete={handleDelete}
                    onChange={onChange}
                    onDelete={onDelete}
                    cardSizes={cardSizes}
                    imageStyle={imageStyle}
                    isMultiUpload={isMultiUpload}
                  />
                ) : null}

                {!!error && <p className="text-danger m-0">{error?.message}</p>}
              </Fragment>
            );
          }}
        />
      </div>
    </div>
  );
};

export default CustomImageUpload;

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

