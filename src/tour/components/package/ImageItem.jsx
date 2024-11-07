import React from 'react';
import { Controller } from 'react-hook-form';
import FormLabel from '../../../shared/components/FormLabel';
import { CustomSelect } from '../../../shared/hook-form-components';
import PackageTourImageDropzone from './PackageTourImageDropzone';
import CustomFileUploader from '../../../shared/components/custom-file-uploader/CustomFileUploader';

export const ImageItem = ({
  name,
  control,
  register,
  index,
  setValue,
  handleRemove,
  append,
  fieldsLength,
  allImagePosition,
  isEditMode,
  isHideStatus = false,
  trigger = () => {}
}) => {
  return (
    <div className="card p-3 mb-4 rounded">
      <div className="row align-items-center">
        <div className="col-lg-6">
          <div className="row align-items-center">
            <div className="col-lg-4">
              <FormLabel
                title={`Image Upload`}
                id={
                  isEditMode ? `${name}.${index}.path` : `${name}.${index}.file`
                }
                required
              />
            </div>
            <div className="col-lg-8">
              <CustomFileUploader
                control={control}
                name={
                  isEditMode ? `${name}.${index}.path` : `${name}.${index}.file`
                  }
                isMultiple={false}
                btnText="Browse Image"
                maxSizeInMb={2}
                acceptedFileTypes={{
                  'image/jpeg': [],
                  'image/png': [],
                  'image/webp': [],
                  'image/svg': ['.svg']
                }}
                // TODO: Doesn't work properly
                maxFiles={3}
                label={'Location Image'}
                isRequired
              />
              {/* <PackageTourImageDropzone
                control={control}
                lengthInfo={'(Min Width:240px X Min Height:88px)'}
                aspectRatioInfo={'450/200'}
                widthInfo={'350px'}
                registerName={
                  isEditMode ? `${name}.${index}.path` : `${name}.${index}.file`
                }
                maxSize={2}
                setValue={setValue}
                trigger={trigger}
              /> */}
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="controller d-flex flex-wrap align-items-center justify-content-between justify-lg-content-end gap-5">
            <div
              className="d-flex flex-column flex-lg-row justify-content-between align-items-center gap-3"
              style={{ flexBasis: '400px' }}>
              <div>
                <CustomSelect
                  control={control}
                  name={`${name}.${index}.position`}
                  options={allImagePosition?.map(({ name = '', id = '' }) => ({
                    value: id,
                    name
                  }))}
                  label="Position"
                  isRequired
                />
              </div>
              {!isHideStatus ? (
                <div className="d-flex align-items-center gap-3">
                  <FormLabel title="Status" />
                  <div className="form-check form-switch">
                    <Controller
                      control={control}
                      name={`${name}.${index}.isActive`}
                      render={({ field, fieldState: { error } }) => (
                        <input
                          {...field}
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          id={`${name}.${index}.isActive`}
                          defaultChecked={field?.value}
                        />
                      )}
                    />
                  </div>
                </div>
              ) : (
                <input
                  {...register(`${name}.${index}.isActive`, {
                    value: true
                  })}
                  hidden
                />
              )}
            </div>
            <div
              className="actions d-flex justify-content-end align-items-center ms-auto"
              style={{ flexBasis: '250px' }}>
              {fieldsLength !== 1 && (
                <button
                  className="btn btn-danger"
                  onClick={() => handleRemove(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              )}

              {fieldsLength - 1 == index && (
                <button
                  type="button"
                  className="btn btn-success w-100 ms-2"
                  onClick={() => {
                    append({
                      isActive: true,
                      file: ''
                    });
                  }}>
                  {`+ Add Image`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
