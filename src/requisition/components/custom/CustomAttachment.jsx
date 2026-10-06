// --- third-party packages ---
import React, { Fragment, useEffect, useState } from 'react';
import Dropzone from 'react-dropzone';
import { Controller, useWatch } from 'react-hook-form';

// --- other modules ---
import { ALLOWED_FILE_TYPES } from '@/constants/allowedFileTypes';

// --- local ---
import styles from './customAttachment.module.css';

const sizeOfFile = (bytes) => {
  if (typeof bytes !== 'number') {
    return '';
  }

  if (bytes === 0) {
    return '0.00 B';
  }
  let e = Math.floor(Math.log(bytes) / Math.log(1024));
  return (
    (bytes / Math.pow(1024, e))?.toFixed(2) + ' ' + ' KMGTP'?.charAt(e) + 'B'
  );
};

const CustomAttachment = ({
  // Project-wide allowlist (see constants/allowedFileTypes.js). Callers can
  // still narrow it by passing their own map; they should never widen it.
  fileType = ALLOWED_FILE_TYPES,
  componentTextLabel = 'Image or PDF or Excel',
  control,
  lengthInfo,
  widthInfo,
  aspectRatioInfo,
  registerName,
  multiple = false,
  disableClearAddBtn = false,
  customStyle = {},
  isClearDisabled = false
}) => {
  const [duplicateError, setDuplicateError] = useState('');

  // The warning is local state, but the files live in the form - so a form
  // reset() (or any other path that empties the field) cleared the files and
  // left "You have already selected: X" pointing at nothing. An empty field
  // has nothing to be a duplicate of, so the warning goes with it.
  const watchedFiles = useWatch({ control, name: registerName });
  useEffect(() => {
    if (!watchedFiles?.length) setDuplicateError('');
  }, [watchedFiles]);

  let prevFiles;

  function onDrop(files, onChange, value) {
    if (files?.length === 0) {
      onChange(null);
      setDuplicateError('');
      return;
    }

    // Check for duplicates
    const duplicateFiles = files.filter((file) =>
      value?.some((existingFile) => existingFile.name === file.name)
    );

    if (duplicateFiles.length > 0) {
      setDuplicateError('You have already selected: ' + duplicateFiles[0].name);
      return;
    } else {
      setDuplicateError(''); // Clear the error if no duplicates
    }

    if (prevFiles) {
      const newFiles = [...prevFiles, ...files];

      const _finalFiles = Array?.from(
        newFiles.reduce((uniqueSet, currentObject) => {
          const key = currentObject.path;

          if (!uniqueSet.has(key)) {
            uniqueSet.add(key);
          }

          return uniqueSet;
        }, new Set())
      ).map((key) => newFiles.find((obj) => obj.path === key));

      onChange(_finalFiles);
      prevFiles = [];
      return;
    }

    onChange(files);
  }

  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Fragment>
          <Dropzone
            disabled={disableClearAddBtn}
            onDrop={(files) => onDrop(files, onChange, value)}
            noClick
            accept={fileType}
            multiple={multiple}>
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  className: 'dropzone col-10 col-xs-8 col-sm-9',
                  style: {
                    aspectRatio: aspectRatioInfo,
                    width: widthInfo,
                    maxHeight: 150,
                    ...customStyle
                  }
                })}>
                <input {...getInputProps()} />

                {/* {!value ? ( */}
                <div
                  className="dropzone__selector d-flex flex-column justify-content-center align-items-center p-3"
                  style={{
                    opacity: disableClearAddBtn ? 0.6 : 1
                  }}>
                  <p className="text-muted px-3 text-center">
                    Drag and drop files here
                  </p>

                  <p
                    className="text-muted text-center"
                    style={{
                      fontSize: '.75rem',
                      fontStyle: 'italic'
                    }}>
                    <span className="text-center">
                      {lengthInfo} Use Only {componentTextLabel}
                    </span>
                  </p>

                  <button
                    disabled={disableClearAddBtn}
                    type="button"
                    onClick={open}
                    className={`btn btn-success mt-2 ${styles['text-truncate']}`}>
                    Choose [ {componentTextLabel} ]
                  </button>
                </div>
                {/* ) : (
                  <div className="dropzone__preview ">
                    <div className="d-flex p-2 w-100 h-100 overflow-auto align-items-start gap-2">
                      {value?.map((item, index) => (
                        <Fragment key={index}>
                          <ItemContainer
                            onDrop={onDrop}
                            onChange={onChange}
                            value={value}
                            item={item}>
                            {item?.type?.startsWith('image/') ? (
                              <img
                                key={index}
                                className={`${styles['img-sizing']} position-relative bg-white border shadow`}
                                src={URL.createObjectURL(item)}
                                alt={item?.name ?? ''}
                                style={{ aspectRatio: aspectRatioInfo }}
                              />
                            ) : (
                              <h5
                                className={`d-flex px-2 w-100 h-100 text-center align-items-center bg-white border rounded rounded-5 shadow justify-content-center ${styles['word-break']} ${item?.type?.startsWith('application/pdf') ? styles['pdf-bg'] : styles['xlc-bg']}`}>
                                {item?.name}
                              </h5>
                            )}
                          </ItemContainer>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                )} */}

                {/*------------ clear all ------------*/}
                {multiple && !disableClearAddBtn
                  ? value?.length > 0 && (
                      <button
                        type="button"
                        className={`${styles['clear-all-btn']} dropzone__preview__remove border border-danger px-2 py-1`}
                        onClick={() => {
                          prevFiles = null;
                          onChange(null);
                        }}>
                        Clear All
                        {/* <i className="material-icons">close</i> */}
                      </button>
                    )
                  : null}

                {/*------------ add more ------------ */}
                {multiple && !disableClearAddBtn
                  ? value?.length > 0 && (
                      <button
                        type="button"
                        className={`${styles['add-more-btn']} dropzone__preview__remove px-2 py-1 border border-primary`}
                        onClick={() => {
                          prevFiles = value;
                          open();
                        }}>
                        Add More
                      </button>
                    )
                  : null}
              </div>
            )}
          </Dropzone>

          {/* Duplicate file error message */}
          {duplicateError && (
            <p className="text-danger mt-2">{duplicateError}</p>
          )}

          {/* preview */}
          <div className="d-flex flex-column my-2">
            {!!value &&
              typeof value !== 'string' &&
              value?.map((val, index) => (
                <div
                  className={`position-relative p-1 mt-2`}
                  style={{
                    backgroundColor: 'var(--table-row-muted-bg)',
                    borderRadius: '0.45rem'
                  }}
                  key={index}>
                  <p key={index} className="m-0 ps-2">
                    {index + 1}. {val?.name} ({sizeOfFile(val?.size)}){' '}
                    {val?.type.startsWith('image/') ? '🖼️' : '📄'}
                  </p>
                  {!isClearDisabled && (
                    <button
                      type="button"
                      className={`${styles['material-icons__sm']}`}
                      onClick={() => {
                        const _files = value?.filter(
                          (file) => file?.path !== val?.path
                        );
                        onDrop(_files, onChange);
                      }}>
                      <i type={'button'} className={`material-icons`}>
                        close
                      </i>
                    </button>
                  )}
                </div>
              ))}
          </div>

          {!!errors && (
            <p className="text-danger m-0">{errors[registerName]?.message}</p>
          )}
        </Fragment>
      )}
    />
  );
};

export default React.memo(CustomAttachment);

