import React from 'react'
import FormLabel from '../common/FormLabel'
import PackageTourImageDropzone from './PackageTourImageDropzone'
import { Controller } from 'react-hook-form'

export const ImageItem = ({
  name,
  control,
  index,
  setValue,
  handleRemove,
  append,
  fieldsLength,
  allImagePosition,
  isEditMode
}) => {
  return (
    <div className="card p-3 mb-4 rounded">
      <div className="row">
        <div className="col-6">
          <FormLabel title={`Image Upload`} required />
          <PackageTourImageDropzone
            control={control}
            lengthInfo={'(Min Width:240px X Min Height:88px)'}
            aspectRatioInfo={'450/200'}
            widthInfo={'350px'}
            registerName={
              isEditMode ? `${name}.${index}.path` : `${name}.${index}.file`
            }
            maxSize={2}
            setValue={setValue}
          />
        </div>
        <div className="col-6 d-flex justify-content-between align-items-center">
          <div className="controller d-flex align-items-center gap-5">
            <div>
              <FormLabel title="Position" required />
              <Controller
                control={control}
                name={`${name}.${index}.position`}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <select
                      className={`form-select ${
                        error?.message ? 'border-danger' : ''
                      }`}
                      id="imagePosition-id"
                      {...field}>
                      <option value={''} hidden>
                        Select one
                      </option>
                      {allImagePosition?.map(({ name = '', id = '' }) => (
                        <option value={id} key={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                    {error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
            </div>
            <div>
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
          </div>
          <div className="actions">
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
                className="btn btn-success ms-2"
                onClick={() => {
                  append({
                    isActive: true
                  })
                }}>
                + Add Image
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
