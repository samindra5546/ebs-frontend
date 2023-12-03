import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
// import MyJoditEditor from '../../../tour/components/hook-form-components/MyJoditEditor';
import Select from 'react-select';
import PackageTourImageDropzone from '../../../tour/components/package/PackageTourImageDropzone';

export const StepOne = ({ nextStep, formData, setFormData }) => {
  const visaCountrySchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Visa Country Name is required')
        .max(20, "Visa Country Name shouldn't be larger than 20 characters"),

      tags: yup.array().of(
        yup.object().shape({
          tagIdentifier: yup.string(),
          tagPosition: yup.string()
          // .number().transform((_, val) => (val === '' ? null : Number(val)))
        })
      )
    })
    .required();

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    // resolver: yupResolver(visaCountrySchema),
    defaultValues: formData?.stepOne
  });

  const { fields, append, remove } = useFieldArray({
    name: 'tags',
    control
  });

  const activeStatus = watch('isActive');

  const handleFormSubmit = (data) => {
    console.log('data----', data);

    setFormData((prevState) => ({ ...prevState, stepOne: data }));

    nextStep();
  };

  console.log('errors', errors);

  return (
    <Fragment>
      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Country Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>

                  <Controller
                    control={control}
                    defaultValue="1"
                    name="name"
                    rules={{ required: true }}
                    render={({ field, value, name, ref }) => (
                      <Select
                        name={field.name}
                        inputRef={field.ref}
                        options={[
                          { value: '1', label: 'Bangladesh' },
                          { value: '2', label: 'Bhutan' },
                          { value: '3', label: 'Maldives' }
                        ]}
                        value={[
                          { value: '1', label: 'Bangladesh' },
                          { value: '2', label: 'Bhutan' },
                          { value: '3', label: 'Maldives' }
                        ].find((c) => c.value === field.value)}
                        onChange={(val) => field.onChange(val.value)}
                      />
                    )}
                  />

                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-bold">Status</label>
                  <div className="form-check form-switch">
                    <input
                      role="switch"
                      className="form-check-input"
                      type="checkbox"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label">
                      {activeStatus === true ? `Active` : `Inactive`}
                    </label>
                  </div>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.isActive?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="row mt-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Visa Service Image
                    <span className="text-danger">&nbsp;</span>
                  </label>
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={`(Width: 800px X Height: 400px)`}
                    aspectRatioInfo={'450/200'}
                    widthInfo={'350px'}
                    registerName={'image'}
                    maxSize={2}
                    // registerpath={(v) => setValue(`image.path`, v?.path)}
                    isDisableIndex
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Country Banner Image
                    <span className="text-danger">&nbsp;</span>
                  </label>
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={`(Width: 800px X Height: 400px)`}
                    aspectRatioInfo={'450/200'}
                    widthInfo={'350px'}
                    registerName={'image2'}
                    maxSize={2}
                    // registerpath={(v) => setValue(`image.path`, v?.path)}
                  />
                </div>
              </div>

              <div className="row">
                {fields.map((field, index) => (
                  <Fragment key={index}>
                    <div className="col-md-6 mt-3">
                      <label className="form-label fw-bold">
                        Tag Identifier
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <select
                        className="form-select"
                        defaultValue=""
                        {...register(`tags.${index}.tagIdentifier`)}>
                        <option value="">--Select--</option>
                        <option value="Identifier 1">Identifier 1</option>
                        <option value="Identifier 2">Identifier 2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.tags?.[index]?.tagIdentifier?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-4 mt-3">
                      <label className="form-label fw-bold">
                        Tag Position
                        <span className="text-danger">&nbsp;</span>
                      </label>
                      <select
                        className="form-select"
                        defaultValue=""
                        {...register(`tags.${index}.tagPosition`)}>
                        <option value="">--Select--</option>
                        <option value="Position 1">Position 1</option>
                        <option value="Position 2">Position 2</option>
                      </select>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.tags?.[index]?.tagPosition?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-md-1 mt-5">
                      {index > 0 && (
                        <button
                          type="button"
                          className="btn btn-danger px-2 py-0"
                          onClick={() => remove(index)}>
                          <i className="bi bi-trash-fill"></i>
                        </button>
                      )}
                    </div>
                  </Fragment>
                ))}

                <div className="col-md-1 mt-5">
                  <button
                    type="button"
                    className="btn btn-success px-2 py-0"
                    onClick={() =>
                      append({ tagIdentifier: '', tagPosition: '' })
                    }>
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <button className="btn btn-secondary float-end">Continue</button>
          </div>
        </form>
      </div>
    </Fragment>
  );
};
