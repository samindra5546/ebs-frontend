import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import * as yup from 'yup';
import Select from 'react-select';
import PackageTourImageDropzone from '../../../tour/components/package/PackageTourImageDropzone';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import CountryTagSorts from './CountryTagSorts';

export const StepOne = ({ nextStep, formData, setFormData }) => {
  console.log('🚀 ~ file: StepOne.jsx:10 ~ StepOne ~ formData:', formData);
  const visaCountryStepOneSchema = yup
    .object({
      countryId: yup.object().required('Visa country name is required'),

      tags: yup.array().of(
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
        .required('Country banner image is required')
    })
    .required();

  const visaCountryStepOneSchemaEditMode = yup
    .object({
      countryId: yup.string().required('Visa country name is required'),

      tags: yup.array().of(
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
        .required('Country Banner Image is required')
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

  // const { data: dataTagList, refetch: refetchTag } = useVisaQuery(
  //   'tag_list',
  //   `/visaCountries/tagIdentifiers`
  // );

  const { data: tagIdentifierResponse, refetch } = useVisaQuery(
    ['country_tag_identifier'],
    `/visaCountries/tagIdentifiers`,
    {
      onSuccess: (response) => {
        // response.forEach(item => {
        //   setTagIdentifierIds(prevState => [...prevState, item.id]);
        // });
      }
    }
  );

  console.log('tagIdentifierResponse', tagIdentifierResponse);

  const { data: usedSortOrders, refetch: refetchUsedSortOrders } = useVisaQuery(
    ['country_used_sort_orders'],
    `/visaCountries/usedIdentifiersSortOrder`
  );

  console.log('usedSortOrders', usedSortOrders);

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

              <div className="row mt-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Visa Service Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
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

                <div className="col-md-6">
                  <label className="form-label fw-bold">
                    Country Banner Image
                    <span className="text-danger">&nbsp;*</span>
                  </label>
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
                // <Fragment key={index}>
                //   <div className="row">
                //     <div className="col-md-6 mt-3">
                //       <label className="form-label fw-bold">
                //         Tag Identifier
                //         <span className="text-danger">&nbsp;</span>
                //       </label>
                //       <select
                //         className="form-select"
                //         defaultValue=""
                //         {...register(`tags.${index}.tagIdentifierId`)}>
                //         <option value="">--Select--</option>
                //         {dataTagList?.map((tag, index) => (
                //           <option
                //             key={index}
                //             value={tag.id}
                //             hidden={getValues(`tags`)?.find(
                //               (i) => i?.tagIdentifierId == tag.id
                //             )}>
                //             {tag.name}
                //           </option>
                //         ))}
                //       </select>
                //       {errors && (
                //         <p className="text-danger m-0">
                //           {errors.tags?.[index]?.tagIdentifierId?.message}
                //         </p>
                //       )}
                //     </div>

                //     <div className="col-md-4 mt-3">
                //       <label className="form-label fw-bold">
                //         Tag Position
                //         <span className="text-danger">&nbsp;</span>
                //       </label>
                //       <select
                //         className="form-select"
                //         defaultValue=""
                //         {...register(`tags.${index}.displayPosition`)}>
                //         <option value="">--Select--</option>
                //         {Array.apply(null, { length: 6 }).map(
                //           (value, index) => (
                //             <option
                //               key={index}
                //               value={index + 1}
                //               hidden={getValues(`tags`)?.find(
                //                 (i) => i?.displayPosition == index + 1
                //               )}>
                //               {index + 1}
                //             </option>
                //           )
                //         )}
                //       </select>
                //       {errors && (
                //         <p className="text-danger m-0">
                //           {errors.tags?.[index]?.displayPosition?.message}
                //         </p>
                //       )}
                //     </div>

                //     <div className="col-md-2 mt-5 d-flex gap-2">
                //       <button
                //         type="button"
                //         className="btn btn-success px-2 py-0"
                //         onClick={() =>
                //           append({ tagIdentifierId: '', displayPosition: '' })
                //         }>
                //         <i className="fa-solid fa-plus"></i>
                //       </button>
                //       {index > 0 ? (
                //         <button
                //           type="button"
                //           className="btn btn-danger px-2 py-0"
                //           onClick={() => remove(index)}>
                //           <i className="bi bi-trash-fill"></i>
                //         </button>
                //       ) : (
                //         <button
                //           disabled
                //           type="button"
                //           className="btn btn-danger px-2 py-0"
                //           onClick={() => remove(index)}>
                //           <i className="bi bi-trash-fill"></i>
                //         </button>
                //       )}
                //     </div>
                //   </div>
                // </Fragment>
              ))}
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
