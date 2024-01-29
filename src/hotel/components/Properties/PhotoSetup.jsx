import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm, useWatch } from 'react-hook-form';
import { CustomSelect } from '../../../shared/hook-form-components';
import {
  photoSetupDefaultValues as defaultValues,
  photoSetupFormSchema as schema
} from './PhotoSetupFormOptions';

const mockImageCategoryList = [
  {
    label: 'Category 1',
    value: 1
  },
  {
    label: 'Category 2',
    value: 2
  },
  {
    label: 'Category 3',
    value: 3
  }
];

const mockRoomTypeList = [
  {
    label: 'Room 1',
    value: 1
  },
  {
    label: 'Room 2',
    value: 2
  },
  {
    label: 'Room 3',
    value: 3
  }
];

export const PhotoSetup = () => {
  const [categoryImages, setCategoryImages] = useState([]);
  const [roomImages, setRoomImages] = useState([]);

  const { handleSubmit, control, setValue } = useForm({
    mode: 'all',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const [photoCategory, roomType] = useWatch({
    control,
    name: ['photoCategory', 'roomType']
  });

  const deleteImage = (imageType, currentFile) => {
    if (imageType === 'room') {
      setRoomImages((prev) => {
        return {
          ...prev,
          [roomType]: prev[roomType].filter(
            (storedImage) => storedImage?.path !== currentFile?.path
          )
        };
      });
    } else if (imageType === 'category') {
      setCategoryImages((prev) => {
        return {
          ...prev,
          [photoCategory]: prev[photoCategory].filter(
            (storedImage) => storedImage?.path !== currentFile?.path
          )
        };
      });
    }
  };

  const deleteByType = (imageType, keyName) => {
    if (imageType === 'room') {
      setRoomImages((prev) => {
        return {
          ...prev,
          [keyName]: null
        };
      });
    } else if (imageType === 'category') {
      setCategoryImages((prev) => {
        return {
          ...prev,
          [keyName]: null
        };
      });
    }
  };

  const onSubmit = handleSubmit((data) => {
    // TODO - perform post operation
  });

  return (
    <form className="form-validate" onSubmit={onSubmit} noValidate>
      <div className="card">
        <div className="card-body">
          <div className="row gy-4">
            <div>
              <h4>Photos</h4>
              <hr />
              <p className="text-muted">
                Please provide detailed information about existing beds in a
                room. DO NOT include extra beds.
              </p>
            </div>

            {Object.keys(roomImages).find(
              (key) =>
                Array.isArray(roomImages[key]) && roomImages[key].length > 0
            ) ? (
              <div className="col-12 border border-rounded p-3">
                <Tags
                  type="room"
                  inputName="roomType"
                  currentInputValue={roomType}
                  typeArray={mockRoomTypeList}
                  imageArray={roomImages}
                  setValue={setValue}
                  deleteFn={deleteByType}
                />
              </div>
            ) : null}

            <div className="col-12">
              <div className="row border border-rounded p-3">
                <div className="col-lg-6 d-flex flex-column gap-3">
                  <CustomSelect
                    control={control}
                    options={mockRoomTypeList}
                    name="roomType"
                    label="Choose Room and Upload Photo"
                  />
                </div>
                <div className="col-lg-6 d-flex flex-column gap-3">
                  <BrowseImage
                    index={roomType}
                    uploadingEnabled={!!roomType}
                    setFiles={setRoomImages}
                  />
                </div>
                <div className="col-12">
                  <ImageDisplay
                    type="room"
                    images={roomImages}
                    index={roomType}
                    deleteFn={deleteImage}
                  />
                </div>
              </div>
            </div>

            {Object.keys(categoryImages).find(
              (key) =>
                Array.isArray(categoryImages[key]) &&
                categoryImages[key].length > 0
            ) ? (
              <div className="col-12 border border-rounded p-3">
                <Tags
                  type="category"
                  inputName="photoCategory"
                  currentInputValue={photoCategory}
                  typeArray={mockImageCategoryList}
                  imageArray={categoryImages}
                  setValue={setValue}
                  deleteFn={deleteByType}
                />
              </div>
            ) : null}

            <div className="col-12">
              <div className="row border border-rounded p-3">
                <div className="col-lg-6 d-flex flex-column gap-3">
                  <CustomSelect
                    control={control}
                    options={mockImageCategoryList}
                    name="photoCategory"
                    label="Choose Category of Photo"
                  />
                </div>
                <div className="col-lg-6 d-flex flex-column gap-3">
                  <BrowseImage
                    index={photoCategory}
                    uploadingEnabled={!!photoCategory}
                    setFiles={setCategoryImages}
                  />
                </div>
                <div className="col-12">
                  <ImageDisplay
                    type="category"
                    images={categoryImages}
                    index={photoCategory}
                    deleteFn={deleteImage}
                  />
                </div>
              </div>
            </div>
            <div className="col-12 d-flex justify-content-end">
              <button type="submit" className="btn btn-primary">
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

function Tags({
  type = '',
  inputName = '',
  currentInputValue = null,
  typeArray = [],
  imageArray = [],
  setValue = () => {},
  deleteFn = () => {}
}) {
  return (
    <div className="d-flex gap-3 flex-wrap">
      {Object.keys(imageArray).map((key) =>
        Array.isArray(imageArray[key]) && imageArray[key].length > 0 ? (
          <div
            className="border border-rounded rounded overflow-hidden d-flex align-items-center user-select-none"
            key={key}>
            <div
              className={`px-2 d-flex align-items-center gap-2 h-100 ${
                currentInputValue === key ? 'bg-primary' : ''
              }`}
              role="button"
              onClick={() => setValue(inputName, key)}>
              <span
                className={`rounded-circle d-flex justify-content-center align-items-center ${
                  currentInputValue === key ? 'bg-white' : 'bg-light'
                }`}
                style={{
                  width: '1.4rem',
                  height: '1.4rem',
                  fontSize: '0.8rem'
                }}>
                {imageArray[key].length}
              </span>
              <span className={currentInputValue === key ? 'text-white' : ''}>
                {
                  typeArray?.find(
                    (roomType) => roomType?.value === parseInt(key)
                  )?.label
                }
              </span>
            </div>
            <span
              className="py-2 bg-danger text-white"
              style={{
                fontSize: '0.7rem',
                paddingLeft: '0.7rem',
                paddingRight: '0.7rem'
              }}
              role="button"
              onClick={() => deleteFn(type, key)}>
              <i className="fa-solid fa-x"></i>
            </span>
          </div>
        ) : null
      )}
    </div>
  );
}

function ImageDisplay({ type, images, index, deleteFn }) {
  return (
    <>
      {Array.isArray(images[index]) && images[index].length > 0 ? (
        <div className="d-flex gap-4 flex-wrap py-4">
          {images[index].map((file) => (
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
                onClick={() => deleteFn(type, file)}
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
          ))}
        </div>
      ) : null}
    </>
  );
}

function BrowseImage({ index, uploadingEnabled = false, setFiles = () => {} }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      setFiles((prev) => {
        if (index in prev && Array.isArray(prev[index])) {
          const filteredFiles = acceptedFiles.filter((fileToSave) =>
            prev[index].findIndex(
              (storedFile) => storedFile.path === fileToSave.path
            ) === -1
              ? true
              : false
          );

          return { ...prev, [index]: [...prev[index], ...filteredFiles] };
        } else {
          return { ...prev, [index]: acceptedFiles };
        }
      });
    },
    [index]
  );

  const { getRootProps, getInputProps } = useDropzone({ noDrag: true, onDrop });

  return (
    <div className="form-group mb-3 row">
      <div className="col-12">
        <div
          className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative user-select-none"
          style={{
            backgroundColor: '#e9ecef',
            border: '1px solid #9568ff'
          }}>
          <span className="user-select-none">Choose a File</span>
          <div
            {...(uploadingEnabled ? getRootProps() : {})}
            {...(uploadingEnabled ? { role: 'button' } : {})}
            className={`position-absolute px-3 ${
              uploadingEnabled ? 'bg-primary text-white' : 'bg-light text-muted'
            }`}
            style={{ top: 0, right: 0, bottom: 0 }}>
            {uploadingEnabled && <input {...getInputProps()} />}
            Browse
          </div>
        </div>
      </div>
    </div>
  );
}
