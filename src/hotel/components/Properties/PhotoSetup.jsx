import { DevTool } from '@hookform/devtools';
import React, { useCallback, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { CustomSelect } from '../../../shared/hook-form-components';
import {
  photoSetupDefaultValues as defaultValues,
  photoSetupFormSchema as schema
} from './PhotoSetupFormOptions';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDropzone } from 'react-dropzone';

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

export const PhotoSetup = () => {
  const { handleSubmit, control } = useForm({
    mode: 'all',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const { fields, append } = useFieldArray({
    name: 'photoCategoryList',
    control
  });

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
                    options={mockImageCategoryList}
                    name={`photoCategoryList.${0}`}
                    label="Choose Category of Photo"
                  />
                </div>
                <div className="col-lg-6 d-flex flex-column gap-3">
                  <BrowseImage />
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

function BrowseImage() {
  const [files, setFiles] = useState([]);

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles);
    // Do something with the files
  }, []);

  const { getRootProps, getInputProps } = useDropzone({ noDrag: true, onDrop });

  return (
    <div className="form-group mb-3 row">
      <div className="col-12">
        <div
          className="form-control fs-6 d-flex align-items-center text-truncate text-muted position-relative"
          style={{
            backgroundColor: '#e9ecef',
            border: '1px solid #9568ff'
          }}>
          <span className="user-select-none">Choose a File</span>
          <div
            {...getRootProps()}
            role="button"
            className="position-absolute px-3 bg-primary text-white"
            style={{ top: 0, right: 0, bottom: 0 }}>
            <input {...getInputProps()} />
            Browse
          </div>
        </div>

        {Array.isArray(files)
          ? files.length > 0
            ? files.map((file, idx) => (
                <img
                  style={{ height: '100px' }}
                  key={idx}
                  src={URL.createObjectURL(file)}
                />
              ))
            : null
          : null}
      </div>
    </div>
  );
}
