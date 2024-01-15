import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import JoditEditor from 'jodit-react';
import React, { Fragment, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import ImageDropzone from '../../components/Common/ImageDropzone';
import TableSearchBar from '../../components/Common/TableComponents/TableSearchBar';
import B2CServiceTable from '../../components/Features/B2CService/B2CServiceTable';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';

const B2CService = () => {
  const [b2cServiceId, setB2cServiceId] = useState('');
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const editor = useRef(null);

  const { ImageConfiguration = {} } = useConfigurationContext();

  const B2CServiceIconUrlImageUrlWidth =
    ImageConfiguration?.B2CServiceIconUrlImageUrlWidth;
  const B2CServiceIconUrlImageUrlHeight =
    ImageConfiguration?.B2CServiceIconUrlImageUrlHeight;
  const B2CServiceBannerImageUrlWidth =
    ImageConfiguration?.B2CServiceBannerImageUrlWidth;
  const B2CServiceBannerImageUrlHeight =
    ImageConfiguration?.B2CServiceBannerImageUrlHeight;
  const B2CServiceFeaturedImageUrlWidth =
    ImageConfiguration?.B2CServiceFeaturedImageUrlWidth;
  const B2CServiceFeaturedImageUrlHeight =
    ImageConfiguration?.B2CServiceFeaturedImageUrlHeight;

  // getting B2CService data
  const {
    isLoading: allB2CServiceLoading,
    refetch,
    data: allB2CService = {}
  } = useQuery(
    [
      `/api/B2CService/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting dropdown data
  const { data: { data: b2cServiceCode = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  //getting dropdown data
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );
  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/B2CService/Get/${b2cServiceId}`],

    {
      enabled: !!b2cServiceId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        b2cServiceHandler(data);
      },
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  //create schema
  let b2cServiceCodeData = b2cServiceCode?.map((item = {}) => `${item?.id}`);
  let platformTypeData = platformTypes?.map((item = {}) => `${item?.id}`);

  const b2c_service_schema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('B2C service name is required')
        .max(200, 'B2C service name should be less than 200 characters'),
      serviceCode: yup
        .mixed()
        .oneOf(b2cServiceCodeData ?? [], 'Choose a service')
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypeData ?? [], 'Choose a platform type')
        .required(),
      iconImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('Icon is required');
        } else {
          return yup.string().required();
        }
      }),
      bannerImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('Banner image is required');
        } else {
          return yup.string().required();
        }
      }),
      featuredIconImage: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('Featured image is required');
        } else {
          return yup.string().required();
        }
      })
    })
    .required();

  // ADD mutation
  const { mutate: b2cServiceAddMutate, isLoading: b2cServiceAddMutateLoading } =
    useFlightCreate({
      endpoint: '/api/B2CService/Add',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // PUT mutation
  const { mutate: b2cServiceUpdateMutate, isLoading: b2cServiceUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/B2CService/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setB2cServiceId('');
      }
    });

  // submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(b2c_service_schema)
  });

  // on submit
  const onSubmit = (data) => {
    setValue(
      'iconImage',
      typeof data.iconImage === 'object' ? data.iconImage : null
    );
    setValue(
      'bannerImage',
      typeof data.bannerImage === 'object' ? data.bannerImage : null
    );
    setValue(
      'featuredIconImage',
      typeof data.featuredIconImage === 'object' ? data.featuredIconImage : null
    );

    const mutateFunction = b2cServiceId
      ? b2cServiceUpdateMutate
      : b2cServiceAddMutate;
    mutateFunction(data);
  };

  // update handler
  const b2cServiceHandler = (data) => {
    setB2cServiceId(data?.id);
    clearErrors();
    setValue('id', data.id);
    setValue('name', data.name);
    setValue('serviceCode', `${data.serviceCode}`);
    setValue('platformType', `${data.platformType}`);
    setValue('isFeatured', data.isFeatured);
    setValue('bannerImage', `${data.bannerPath}`);
    setValue('iconImage', `${data.iconPath}`);
    setValue('featuredIconImage', `${data.featuredIconPath}`);
    setValue('description', data.description);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="B2C Service"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {b2cServiceId ? 'Update' : 'Create'} B2C-Service
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-b2c-service-name">
                          Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-b2c-service-name"
                            name="val-b2c-service-name"
                            placeholder="Enter B2C service name"
                            autoComplete="on"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Service Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-serviceCode">
                          Service
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-serviceCode"
                            name="val-from-serviceCode"
                            // disabled={!!singleCurrencyCon?.id}
                            {...register('serviceCode')}>
                            <option hidden>Please select service</option>
                            {b2cServiceCode?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.serviceCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* PlatformType  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-platformType">
                          Platform Type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-platformType"
                            name="val-from-platformType"
                            {...register('platformType')}>
                            <option hidden>Select Platform Type</option>
                            {platformTypes?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Banner image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Banner Image
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${B2CServiceBannerImageUrlWidth}px X Height: ${B2CServiceBannerImageUrlHeight}px)`}
                            registerName={'bannerImage'}
                            aspectRatioInfo={6 / 2}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* icon */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Icon
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${B2CServiceIconUrlImageUrlWidth}px X Height: ${B2CServiceIconUrlImageUrlHeight}px)`}
                            registerName={'iconImage'}
                            aspectRatioInfo={6 / 2}
                          />
                        </div>
                      </div>
                      {/* Featured image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Featured Icon
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${B2CServiceFeaturedImageUrlWidth}px X Height: ${B2CServiceFeaturedImageUrlHeight}px)`}
                            registerName={'featuredIconImage'}
                            aspectRatioInfo={6 / 2}
                          />
                        </div>
                      </div>
                      {/* isFeatured input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isFeatured">
                          Featured Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              defaultChecked
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isFeatured"
                              {...register('isFeatured')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isFeatured">
                              Yes
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-12">
                      {/* Description input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-2 col-form-label"
                          htmlFor="val-description">
                          Description
                        </label>
                        <div className="col-lg-9">
                          <Controller
                            name="description"
                            control={control}
                            defaultValue=""
                            render={({ field: { onChange, value } }) => (
                              <JoditEditor
                                ref={editor}
                                config={{
                                  minHeight: 350,
                                  uploader: {
                                    insertImageAsBase64URI: true
                                  }
                                }}
                                value={value}
                                onBlur={(newContent) => onChange(newContent)}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action button  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!b2cServiceId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={b2cServiceAddMutateLoading}>
                              {b2cServiceAddMutateLoading
                                ? `Saving...`
                                : 'Save'}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              {b2cServiceUpdateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {b2cServiceId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataRefetch();
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setB2cServiceId('');
                            }}
                            className="btn btn-danger">
                            {b2cServiceId ? 'Cancel' : 'Reset'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">B2C-Service List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <B2CServiceTable
                data={allB2CService?.data}
                dataLoading={allB2CServiceLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                setId={setB2cServiceId}
                refetch={refetch}
                b2cServiceId={b2cServiceId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default B2CService;
