// TODO - delete this component

import React from 'react';
import { Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import PackageTourImageDropzone from './PackageTourImageDropzone';

function PackageImageTableRows({
  allImagePosition,
  index,
  disableDelete = true,
  control,
  remove,
  watch,
  setValue,
  image = [],
  name = 'image',
  errors
}) {
  return (
    <tr key={index}>
      <td>
        <PackageTourImageDropzone
          control={control}
          lengthInfo={'(Width: 240px X Height: 88px)'}
          aspectRatioInfo={'450/200'}
          widthInfo={'350px'}
          registerName={`${name}.${index}.file`}
          maxSize={2}
          setValue={setValue}
        />
        {errors?.[name]?.[index]?.file && (
          <p className="text-danger m-0">
            {errors?.[name]?.[index]?.file?.message}
          </p>
        )}
      </td>

      <td>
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
                name={`${name}.${index}.imagePosition`}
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
            </>
          )}
        />
      </td>
      <td>
        {/* <input type="text" className="form-control" /> */}

        <div className="form-switch">
          <Controller
            control={control}
            name={`${name}.${index}.isActive`}
            render={({ field, fieldState: { error } }) => (
              <input
                {...field}
                style={{ marginLeft: '-20px' }}
                className="form-check-input"
                type="checkbox"
                role="switch"
                id={`${name}.${index}.isActive`}
                defaultChecked={field?.value}
              />
            )}
          />
        </div>
      </td>
      <td className="text-center">
        <button
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() =>
            index > 0
              ? remove(index)
              : toast.warn('At last one image required!')
          }>
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>

    // <h1>fcvdfvdf</h1>
  );
}

export default PackageImageTableRows;

