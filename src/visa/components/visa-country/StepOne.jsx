import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import * as yup from 'yup';
import Select from 'react-select';
import PackageTourImageDropzone from '../../../tour/components/package/PackageTourImageDropzone';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import CountryTagSorts from './CountryTagSorts';

export const StepOne = ({ nextStep, formData, setFormData, visaCountryId }) => {
  const [specialOffers, setSpecialOffers] = useState('');
  const [hotDeals, setHotDeals] = useState('');

  const visaCountryStepOneSchema = yup
    .object({
      countryId: yup.object().required('Visa country name is required'),

      countryTagSorts: yup.array().of(
        yup.object().shape({
          tagIdentifierId: yup.string(),
          displayPosition: yup.string()
        })
      ),

      imageFile: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .required('Visa service image is required'),

      bannerFile: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .test(
          'imageDimensions',
          'Image dimensions must be 1920x360 px',
          async (file) => {
            console.log('try to test the image dimension');
            if (!file) return true; // If no file is provided, don't perform the validation.
            if (typeof file === 'string') return true;
            const img = new Image();
            img.src = URL.createObjectURL(file);
            return new Promise((resolve) => {
              img.onload = () => {
                if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

                // Define your criteria for width and height here.
                const width = 1920;
                const height = 360;

                resolve(img.width == width && img.height == height);
              };
            });
          }
        )
        .required('Country banner image is required')
    })
    .required();

  const visaCountryStepOneSchemaEditMode = yup
    .object({
      countryId: yup.string().required('Visa country name is required'),

      countryTagSorts: yup.array().of(
        yup.object().shape({
          tagIdentifierId: yup.string(),
          displayPosition: yup.string()
        })
      ),

      imageFile: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .required('Visa Service Image is required'),

      bannerFile: yup
        .mixed()
        .test('fileSize', 'Maximum file size 6MB', (value) => {
          return value?.size <= 6000000;
        })
        .test(
          'imageDimensions',
          'Image dimensions must be 1920x360 px',
          async (file) => {
            console.log('try to test the image dimension');
            if (!file) return true; // If no file is provided, don't perform the validation.
            if (typeof file === 'string') return true;
            const img = new Image();
            img.src = URL.createObjectURL(file);
            return new Promise((resolve) => {
              img.onload = () => {
                if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

                // Define your criteria for width and height here.
                const width = 1920;
                const height = 360;

                resolve(img.width == width && img.height == height);
              };
            });
          }
        )
        .required('Country banner image is required')
    })
    .required();

  // hook form
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    setFocus,
    getValues,
    control,
    reset,
    resetField,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(
      formData?.isEditMode
        ? visaCountryStepOneSchemaEditMode
        : visaCountryStepOneSchema
    ),
    defaultValues: formData?.stepOne
  });

  const {
    fields: tagSortFields,
    append: appendSortTag,
    remove: removeSortTag
  } = useFieldArray({
    name: 'countryTagSorts',
    control
  });

  const activeStatus = watch('isActive');

  const { data: dataCountryList, refetch: refetchCountry } = useVisaQuery(
    ['country_list'],
    `/visaCountries/countryInfo`,
    {
      select: (data) =>
        data?.map((country) => ({
          value: country?.countryId,
          label: country?.countryName + ' (' + country?.countryCode + ')'
        }))
    }
  );

  const { data: identifiersAndSortOrder, refetch: refetchUsedSortOrders } =
    useVisaQuery(
      ['country_used_sort_orders'],
      `/visaCountries/identifiersAndSortOrder`
    );

  const handleTagSortDelete = (index) => {
    if (index > 0) {
      removeSortTag(index);
    } else {
      if (tagSortFields.length == 1) {
        resetField(`countryTagSorts.${index}.tagIdentifierId`);
        resetField(`countryTagSorts.${index}.displayPosition`);
      } else {
        removeSortTag(index);
      }
    }
  };

  const handleFormSubmit = (data) => {
    setFormData((prevState) => ({ ...prevState, stepOne: data }));
    nextStep();
  };

  const RenderTagSorts = ({ index }) => {
    const selectedTagIdentifier = watch(
      `countryTagSorts.${index}.tagIdentifierId`
    );

    const unUsed = useMemo(() => {
      return identifiersAndSortOrder?.find(
        (item) => item.id == selectedTagIdentifier
      );
    }, [selectedTagIdentifier, identifiersAndSortOrder]);

    const handleTagIdentifierChange = (index, v) => {
      setValue(`countryTagSorts.${index}.displayPosition`, '');
      setValue(`countryTagSorts.${index}.tagIdentifierId`, v?.target?.value);
    };

    if (visaCountryId) {
      if (formData?.stepOne?.countryTagSorts[0]?.tagIdentifierId == 1) {
        setSpecialOffers(
          formData?.stepOne?.countryTagSorts[0]?.displayPosition
        );
      }

      if (formData?.stepOne?.countryTagSorts[1]?.tagIdentifierId == 1) {
        setSpecialOffers(
          formData?.stepOne?.countryTagSorts[1]?.displayPosition
        );
      }

      if (formData?.stepOne?.countryTagSorts[0]?.tagIdentifierId == 2) {
        setHotDeals(formData?.stepOne?.countryTagSorts[0]?.displayPosition);
      }

      if (formData?.stepOne?.countryTagSorts[1]?.tagIdentifierId == 2) {
        setHotDeals(formData?.stepOne?.countryTagSorts[1]?.displayPosition);
      }
    }

    return (
      <div className="row  mb-4 mb-lg-3 mt-lg-1">
        <div className="row col-12 col-lg-11 mb-lg-0">
          <div className="form-group row col-lg-6">
            <label
              className="col-lg-5 col-form-label"
              htmlFor={`countryTagSorts.${index}.tagIdentifierId`}>
              Tag Identifier
            </label>
            <div className="col-lg-7">
              <select
                className="form-select"
                defaultValue=""
                {...register(`countryTagSorts.${index}.tagIdentifierId`)}
                onChange={(v) => handleTagIdentifierChange(index, v)}
                id={`countryTagSorts.${index}.tagIdentifierId`}>
                <option value="">--Select--</option>
                {identifiersAndSortOrder?.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                    hidden={getValues(`countryTagSorts`)?.find(
                      (i) => i?.tagIdentifierId == item.id
                    )}>
                    {item.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group row col-lg-6">
            <label
              className="col-5 col-lg-4  offset-lg-1 offset-sm-0 col-form-label"
              htmlFor={`countryTagSorts.${index}.displayPosition`}>
              Sort Order
            </label>

            <div className="col-lg-7">
              {visaCountryId ? (
                <select
                  className="form-select"
                  // defaultValue={specialOffers}
                  {...register(`countryTagSorts.${index}.displayPosition`)}
                  id={`countryTagSorts.${index}.displayPosition`}>
                  <option value="">--Select--</option>

                  {formData?.stepOne?.countryTagSorts[0]?.tagIdentifierId ==
                    1 && <option value={specialOffers}>{specialOffers}</option>}

                  {formData?.stepOne?.countryTagSorts[1]?.tagIdentifierId ==
                    1 && <option value={specialOffers}>{specialOffers}</option>}

                  {formData?.stepOne?.countryTagSorts[0]?.tagIdentifierId ==
                    2 && <option value={hotDeals}>{hotDeals}</option>}

                  {formData?.stepOne?.countryTagSorts[1]?.tagIdentifierId ==
                    2 && <option value={hotDeals}>{hotDeals}</option>}

                  {unUsed?.unUsedSortOrder.map((item) => {
                    return (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <select
                  className="form-select"
                  defaultValue=""
                  {...register(`countryTagSorts.${index}.displayPosition`)}
                  id={`countryTagSorts.${index}.displayPosition`}>
                  <option value="">--Select--</option>
                  {unUsed?.unUsedSortOrder.map((item) => {
                    return (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    );
                  })}
                </select>
              )}

              {/* <select
                className="form-select"
                defaultValue=""
                {...register(`countryTagSorts.${index}.displayPosition`)}
                id={`countryTagSorts.${index}.displayPosition`}>
                <option value="">--Select--</option>
                {unUsed?.unUsedSortOrder.map((item) => {
                  return (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  );
                })}
              </select> */}

              {errors && (
                <p className="text-danger m-0">
                  {errors.countryTagSorts?.[index]?.displayPosition?.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-1 d-lg-flex justify-content-end mt-3 mt-lg-0">
          <button
            type="button"
            className="btn btn-lg btn-success shadow px-2 py-0"
            onClick={() =>
              appendSortTag({
                tagIdentifierId: '',
                displayPosition: ''
              })
            }>
            <i className="bi bi-plus-circle-fill"></i>
          </button>
          <button
            type="button"
            className="btn btn-lg btn-danger shadow px-2 py-0 ms-2"
            onClick={() => handleTagSortDelete(index)}>
            <i className="bi bi-trash-fill"></i>
          </button>
        </div>
      </div>
    );
  };

  return (
    <Fragment>
      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="countryId">
                    Country Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-3" style={{ width: '380px' }}>
                  <>
                    {formData?.isEditMode ? (
                      <>
                        <input
                          type="text"
                          className="form-control"
                          disabled
                          value={
                            formData?.stepOne?.countryName +
                            ' (' +
                            formData?.stepOne?.countryCode +
                            ')'
                          }
                          id="countryId"
                        />
                      </>
                    ) : (
                      <>
                        <Controller
                          control={control}
                          defaultValue={formData?.stepOne?.countryId}
                          name="countryId"
                          render={({ field, fieldState: { error } }) => (
                            <>
                              <Select
                                {...field}
                                onChange={field.onChange}
                                value={field?.value}
                                options={dataCountryList}
                                inputId="countryId"
                              />

                              {error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
                              )}
                            </>
                          )}
                        />
                      </>
                    )}
                  </>
                </div>
              </div>

              <div className="row mt-3 mb-4">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="imageFile">
                    Visa Service Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-6">
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={``}
                    aspectRatioInfo={'450/200'}
                    widthInfo={'350px'}
                    registerName={'imageFile'}
                    maxSize={2}
                    // registerpath={(v) => setValue(`image.path`, v?.path)}
                    isDisableIndex
                  />
                </div>
              </div>

              <div className="row mt-3 mb-4">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="bannerFile">
                    Country Banner Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-6">
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={``}
                    aspectRatioInfo={'450/200'}
                    widthInfo={'350px'}
                    registerName={'bannerFile'}
                    maxSize={2}
                    // registerpath={(v) => setValue(`image.path`, v?.path)}
                    isDisableIndex
                  />
                </div>
              </div>

              <div className="row mt-3 mb-4">
                <div className="col-md-3">
                  <label className="col-form-label" htmlFor="isActive">
                    Status
                  </label>
                </div>
                <div className="col-md-8 form-check form-switch mx-3">
                  <input
                    role="switch"
                    className="form-check-input"
                    type="checkbox"
                    {...register('isActive')}
                    id="isActive"
                  />
                  <label htmlFor="isActive" className="form-check-label">
                    {activeStatus === true ? `Active` : `Inactive`}
                  </label>
                </div>
                {errors && (
                  <p className="text-danger m-0">{errors.isActive?.message}</p>
                )}
              </div>

              <div className="border py-4 px-2 ">
                {tagSortFields.map((field, index) => (
                  <RenderTagSorts key={index} index={index} />
                ))}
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

