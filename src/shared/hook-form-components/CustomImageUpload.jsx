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
            const onDrop = (acceptedFiles) => {
              console.log('call from onDrop');
              if (onImageChange) {
                onImageChange(isMultiUpload ? acceptedFiles : acceptedFiles[0]);
                return;
              }

              if (isMultiUpload) {
                const current = nestedKey ? value?.[nestedKey] : value;
                console.log({ current });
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
            };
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
                  <div className="d-flex gap-4 flex-wrap py-4">
                    {value.map((file, index) => (
                      <ImageItem
                        key={index}
                        file={file}
                        handleDelete={handleDelete}
                        onChange={onChange}
                        onDelete={onDelete}
                        index={index}
                        value={value}
                      />
                    ))}
                  </div>
                ) : !isMultiUpload && value && !Array.isArray(value) ? (
                  <ImageItem
                    file={value}
                    handleDelete={handleDelete}
                    onChange={onChange}
                    onDelete={onDelete}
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
  value = null
}) => {
  return (
    <div
      key={file?.path}
      className="position-relative"
      style={{
        height: '150px',
        width: '150px'
      }}>
      <img
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center'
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
          zIndex: '100',
          fontSize: '0.8rem'
        }}>
        <i className="fa-solid fa-x"></i>
      </div>
    </div>
  );
};

