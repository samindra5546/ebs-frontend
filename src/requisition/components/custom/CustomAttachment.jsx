import React, { Fragment, useContext, useEffect, useState } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';

import '../../styles/custom-attachment.css';
import { DeleteIdContext } from '../../context/DeleteIdContext';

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

function ItemContainer({ children, onDrop, onChange, value, item  }) {
  return (
    <div
      className='position-relative w-100 h-100 overflow-auto item-container'
    >
      {children}

      <button
        type='button'
        className={`bg-white remove-item-btn`}
        onClick={() => {
          const _files = value?.filter((file) => file?.path !== item?.path);
          

          onDrop(_files, onChange)
        }}>

        <i 
          type={'button'}
          className="material-icons material-icons--ad">close</i>
      </button>
    </div>
  )
}

const CustomAttachment = ({
  control,
  lenghtInfo,
  widthInfo,
  aspectRatioInfo,
  registerName,
  multiple,
  savedFiles,
  disableClearAddBtn = false
}) => {
  // const [deletedIds, ] = useState([""]);
  const {deletedIds, storeDeletedIds} = useContext(DeleteIdContext)

  let prevFiles;

  function onDrop(files, onChange) {
    if (files?.length === 0) {
      onChange(null);
      return;
    }

    if (prevFiles) {
      const newFiles = [...prevFiles, ...files];

      const _finalFiles = Array?.from(newFiles.reduce((uniqueSet, currentObject) => {
        const key = currentObject.path;
    
        if (!uniqueSet.has(key)) {
          uniqueSet.add(key);
        }
    
        return uniqueSet;
      }, new Set())).map(key => newFiles.find(obj => obj.path === key));

      onChange(_finalFiles);
      prevFiles = [];
      return;
    }
   
    onChange(files);
  }

  const _savedFiles = savedFiles?.filter((sFile) => {
    if (deletedIds?.includes(sFile?.id)) {
      return null;
    } else {
      return sFile
    }
  });

  // styles
  const previewImageStyle = {
    aspectRatio: aspectRatioInfo,
    height: 150,
    width: 150,
    objectFit: 'contain',
    border: '1px dashed gray',
    borderRadius: '7px'
  }

  return (
    <Controller
      control={control}
      name={registerName}
      render={({ field: { onChange, value }, formState: { errors } }) => (
        <Fragment>
          <Dropzone
            disabled={disableClearAddBtn}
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
                <input {...getInputProps()} />

                {!value ? (
                  <div className="dropzone__selector" style={{
                    opacity: disableClearAddBtn ? 0.6 : 1
                  }}>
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
                    disabled={disableClearAddBtn}
                      type="button"
                      onClick={open}
                      className="btn btn-primary mt-2 choose-image-dzone-btn">
                      Choose Image / PDF
                    </button>
                  </div>
                ) : (
                  <div className="dropzone__preview overflow-auto w-100 align-items-start">
                    {value?.map((item, index) => (
                      <Fragment key={index}>
                        {item?.type === 'application/pdf'
                          ? <ItemContainer
                          onDrop={onDrop}
                            onChange={onChange}
                            value={value}
                            item={item}
                          >
                            <embed
                              className='pdf-loading position-relative img-sizing'
                              src={
                                URL?.createObjectURL(
                                  new Blob([item], {
                                    type: 'application/pdf'
                                  })
                                )}
                              style={{aspectRatio: aspectRatioInfo}}
                              type="application/pdf"
                            />
                          </ItemContainer>
                          : <ItemContainer
                            onDrop={onDrop}
                            onChange={onChange}
                            value={value}
                            item={item}
                          >
                            <img
                              key={index}
                              className='position-relative img-sizing'
                              src={
                                typeof item === 'string'
                                  ? item
                                  : URL.createObjectURL(item)
                              }
                              alt={item?.name ?? ""}
                              style={{aspectRatio: aspectRatioInfo}}
                            />
                          </ItemContainer>
                        }
                      </Fragment>
                    ))}
                  </div>
                )}

                {/* clear all  */}
                {
                  !disableClearAddBtn ? 
                  (value) && (
                    <button
                      type='button'
                      className="dropzone__preview__remove border border-danger px-2 py-1 clear-all-btn"
                      onClick={() => {
                        prevFiles =  null;
                        onChange(null)}
                      }
                    >
                      Clear All
                      {/* <i className="material-icons">close</i> */}
                    </button>
                  ) : null
                }
                {/* add more */}
                {
                  !disableClearAddBtn ?
                  (value) && (
                    <button
                      type='button'
                      className="dropzone__preview__remove px-2 py-1 border border-primary add-more-btn"
                      onClick={() => {
                        prevFiles = value ;
                        open()
                      }}
                    >
                      Add More
                    </button>
                  ) : null
                }
              </div>
            )}

          </Dropzone>

          {/* previews_files */}
          {savedFiles && <div className="d-flex mt-3 gap-3 overflow-auto" style={{flexWrap: 'wrap'}}>
            {_savedFiles?.length > 0
              ? _savedFiles?.map((sFile) => {
                if (sFile?.filePath?.endsWith('.pdf')) {
                  return (
                    <div
                      key={sFile?.id}
                      id="preview-img-container"
                      className='pdf-loading position-relative'
                    >
                      <embed
                        className='img-fluid'
                        src={`${sFile?.baseUrl}/${sFile?.filePath}`}
                        alt={sFile?.createdDate}
                        style={{ ...previewImageStyle }}
                        type="application/pdf"
                      >
                      </embed>
  
                      <button
                      disabled={disableClearAddBtn}
                        type='button'
                        className={`position-absolute bg-white`}
                        style={{zIndex: 4, borderRadius: '100%', right: -4,display: disableClearAddBtn ? 'none' : 'inline-block'}}
                        onClick={() => storeDeletedIds(sFile?.id)}>
  
                        <i
                          type={'button'}
                          className="material-icons material-icons--ad"
                          style={{
                            display: disableClearAddBtn ? 'none' : 'inline-block'
                          }}
                          >close</i>
                      </button>
                    </div>
                  )
                }
 
                return (
                  <div
                    key={sFile?.id}
                    id="preview-img-container"
                    className='position-relative'
                  >
                    <img
                      className='img-fluid'
                      src={`${sFile?.baseUrl}/${sFile?.filePath}`}
                      alt={sFile?.createdDate}
                      style={{ ...previewImageStyle }}
                    >
                    </img>

                    <button
                    disabled={disableClearAddBtn}
                      type='button'
                      className={`position-absolute bg-white`}
                      style={{zIndex: 4, borderRadius: '100%', right: -4,display: disableClearAddBtn ? 'none' : 'inline-block'}}
                      onClick={() => storeDeletedIds(sFile?.id)}>

                      <i
                        type={'button'}
                        className="material-icons material-icons--ad"
                        style={{
                          display: disableClearAddBtn ? 'none' : 'inline-block'
                        }}
                        >close</i>
                    </button>
                  </div>
                )
              })
              : null}
          </div>}
            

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
