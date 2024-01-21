import { DevTool } from '@hookform/devtools';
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

  const { handleSubmit, control } = useForm({
    mode: 'all',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const [photoCategory, roomType] = useWatch({
    control,
    name: ['photoCategory', 'roomType']
  });

  const deleteRoomImage = (currentFile) => {
    setRoomImages((prev) => {
      return {
        ...prev,
        [roomType]: prev[roomType].filter(
          (storedImage) => storedImage?.path !== currentFile?.path
        )
      };
    });
  };

  const deleteCategoryImage = (currentFile) => {
    setCategoryImages((prev) => {
      return {
        ...prev,
        [photoCategory]: prev[photoCategory].filter(
          (storedImage) => storedImage?.path !== currentFile?.path
        )
      };
    });
  };

  const onSubmit = handleSubmit((data) => {});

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
                  <div className="d-flex gap-4 flex-wrap">
                    {Array.isArray(roomImages[roomType])
                      ? roomImages[roomType].length > 0
                        ? roomImages[roomType].map((file) => (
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
                                onClick={() => deleteRoomImage(file)}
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
                          ))
                        : null
                      : null}
                  </div>
                </div>
              </div>
            </div>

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
                  <div className="d-flex gap-4 flex-wrap">
                    {Array.isArray(categoryImages[photoCategory])
                      ? categoryImages[photoCategory].length > 0
                        ? categoryImages[photoCategory].map((file) => (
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
                                onClick={() => deleteCategoryImage(file)}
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
                          ))
                        : null
                      : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DevTool control={control} placement="bottom-left" />
    </form>
  );
};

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
