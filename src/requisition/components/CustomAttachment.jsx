import React, { Fragment, useCallback, useEffect, useState } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';

import './../styles/custom-attachment.css';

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
  control,
  lenghtInfo,
  widthInfo,
  aspectRatioInfo,
  registerName,
  multiple
}) => {
  const [userFiles, setUserFiles] = useState([]);

  const onDrop = useCallback((files, onChange) => {
    if (files?.length === 0) {
      onChange(null);
      setUserFiles([]);
      return;
    }

    onChange(files);
    setUserFiles(files);
  }, []);

  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Fragment>
          <Dropzone
            onDrop={(files) => onDrop(files, onChange)}
            noClick
            accept={{
              "image/*": [".png", ".gif", ".jpeg", ".jpg", '.svg', ".pdf"],
            }}
            multiple={multiple ?? false}
          >
            {({ getRootProps, getInputProps, open }) => (
              <div
                {...getRootProps({
                  className: 'dropzone col-lg-10',
                  style: {
                    aspectRatio: aspectRatioInfo,
                    width: widthInfo,
                    maxHeight: 200
                  }
                })}>
                  
            {console.log('val', value)}
                <input {...getInputProps()} />
                {!value ? (
                  <div className="dropzone__selector">
                    <p className="text-primary ">
                      Drag and drop your image/pdf here...
                    </p>
                    <p
                      className="text-primary "
                      style={{
                        fontSize: '.75rem',
                        fontStyle: 'italic'
                      }}>
                      {lenghtInfo}
                      <br />
                      <span className="px-4">Use Only Image or PDF</span>
                    </p>

                    <button
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-2 choose-image-dzone-btn">
                      Choose Image / PDF
                    </button>
                  </div>
                ) : (
                    <div className="dropzone__preview overflow-hidden w-100">
                      {value?.map((item, index) => (
                        <>
                          {item?.type === 'application/pdf' ?
                            <embed
                            className='pdf-loading position-relative'
                              src={
                                URL?.createObjectURL(
                                  new Blob([item], {
                                    type: 'application/pdf'
                                  })
                                )}
                              style={{
                                aspectRatio: aspectRatioInfo,
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                              }}
                              type="application/pdf"
                            /> :
                            <img
                              key={index}
                              className='position-relative'
                              src={
                                typeof item === 'string'
                                  ? item
                                  : URL.createObjectURL(item)
                              }
                              alt={item?.name ?? ""}
                              style={{
                                aspectRatio: aspectRatioInfo,
                                width: '100%',
                                height: '100%',
                                objectFit: 'contain'
                              }}
                            />}
                          <button
                          type='button'
                            className="bg-white "
                            style={{
                            }}
                            onClick={() => {
                              const _files = value.filter((file) => file.path !== item.path);
                              onDrop(_files, onChange)
                            }}>

                            <i type={'button'} 
                            className="material-icons "
                             style={{ 
                              height: 'max-content',
                              backgroundColor: 'white',
                              borderRadius: '100px',
                              border: '1px solid rgba(255, 0, 0, 0.4)',}}>close</i>
                          </button>
                        </>
                      ))}

                    <button
                      className="dropzone__preview__remove"
                      onClick={() => onChange(null)}>
                      <i className="material-icons">close</i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </Dropzone>
          {!!value && (typeof value !== 'string') &&
            (value?.map((val, index) => (
              <p key={index} className="m-0 fs-12">
                {index + 1}. {val?.name} ({sizeOfFile(val?.size)}) {val?.type === 'application/pdf' ? "📄" : "🖼️"}
              </p>)
            ))
          }
          {!!errors && (
            <p className="text-danger m-0">{errors[registerName]?.message}</p>
          )}
        </Fragment>
      )}
    />
  );
};

export default React.memo(CustomAttachment)
