import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import * as yup from 'yup';
import Select from 'react-select';
import PackageTourImageDropzone from '../../../tour/components/package/PackageTourImageDropzone';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import CountryTagSorts from './CountryTagSorts';

export const StepOne = ({ nextStep, formData, setFormData }) => {
  const visaCountryStepOneSchema = yup
    .object({
      countryId: yup.object().required('Visa country name is required'),

      countryTagSorts: yup.array().of(
        yup.object().shape({
          tagIdentifierId: yup
            .string()
            .trim()
            .required('Tag Identifier is required'),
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
  const sortOrderItems = [1, 2, 3, 4, 5, 6];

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

  const { data: tagIdentifierResponse, refetch } = useVisaQuery(
    ['country_tag_identifier'],
    `/visaCountries/tagIdentifiers`,
    {
      onSuccess: (response) => {}
    }
  );

  const { data: usedSortOrders, refetch: refetchUsedSortOrders } = useVisaQuery(
    ['country_used_sort_orders'],
    `/visaCountries/usedIdentifiersSortOrder`
  );

  const handleTagSortDelete = (index) => {
    if (index >= 0) {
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

  return (
    <Fragment>
      <div>
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="card">
            <div className="card-body">
              <div className="row">
                <div className="col-md-3">
                  <label className="col-form-label">
                    Country Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-9">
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
                  <label className="col-form-label">Status</label>
                </div>
                <div className="col-md-8 form-check form-switch mx-3">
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
                  <p className="text-danger m-0">{errors.isActive?.message}</p>
                )}
              </div>

              <div className="row mt-3 mb-4">
                <div className="col-md-3">
                  <label className="col-form-label">
                    Visa Service Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-6">
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={`(Width: 800px X Height: 400px)`}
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
                  <label className="col-form-label">
                    Country Banner Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>

                <div className="col-md-6">
                  <PackageTourImageDropzone
                    control={control}
                    lengthInfo={`(Width: 800px X Height: 400px)`}
                    aspectRatioInfo={'450/200'}
                    widthInfo={'350px'}
                    registerName={'bannerFile'}
                    maxSize={2}
                    // registerpath={(v) => setValue(`image.path`, v?.path)}
                  />
                </div>
              </div>

              <div className="border py-4 px-2 ">
                {tagSortFields.map((field, index) => (
                  <CountryTagSorts
                    key={index}
                    index={index}
                    errors={errors}
                    register={register}
                    getValues={getValues}
                    watch={watch}
                    handleTagSortDelete={handleTagSortDelete}
                    usedSortOrders={usedSortOrders}
                    sortOrderItems={sortOrderItems}
                    tagIdentifierResponse={tagIdentifierResponse}
                    appendSortTag={appendSortTag}
                  />
                ))}

                <div className="mb-5">
                  <button
                    type="button"
                    className="btn btn-lg btn-success shadow px-2 py-0 float-end"
                    onClick={() =>
                      appendSortTag({
                        tagIdentifierId: '',
                        displayPosition: ''
                      })
                    }>
                    <i className="bi bi-plus-circle-fill"></i> Add Tag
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
