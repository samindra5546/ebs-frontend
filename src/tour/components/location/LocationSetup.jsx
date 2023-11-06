import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form'
import useUrlPagination from '../../../hooks/useUrlPagination';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import LocationListsTable from './LocationListsTable';
import PointsOfInterest from '../dynamic-point-of-interest-form/pointOfInterestForm.component';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import LocationImageTable from '../dynamic-image-table/LocationImageTable';
import locationSetupScheme from './LocationSchema';
import { toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import CustomLoader from '../../../admin/Components/SharedLayouts/CustomLoader';

export const LocationSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [togglePointOfInterest, setTogglePointOfInterest] = useState(false);
  const [locationSetupId, setLocationSetupId] = useState(null);
  const [showLocationList, setShowLocationList] = useState(true);
  const [locationStatus, setLocationStatus] = useState(true);
  const [loadingState, setLoadingState] = useState({
    locationContents: false,
    pointsOfInterestContents: false
  });
  const inputFormRef = useRef(null);
  const initialData = {
    locationName: '',
    isActive: true,
<<<<<<< HEAD
    pointsOfInterests: []
=======
    pointsOfInterests: [],
    locationTagSorts: [{ tagIdentifierId: '', sortOrder: '' }]
>>>>>>> main
  };
  const [initialFormData, setInitialFormData] = useState(initialData);

  //pagination
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // location create mutation
  const { mutate: locationCreateMutate } = useTourPost(
    '/locations',

    {
      onSuccess: (data) => {
        setLocationSetupId(data?.data?.id);
      }
    }
  );

  // location update mutation
  const { mutate: locationUpdateMutate } = useTourPut(
    `/locations/${locationSetupId}`,
    {
      onSuccess: (data) => {}
    }
  );

  // get all location list
  const { refetch, data: allLocationList } = useTourQuery(
    ['location-list', page, size],
    `/locations?pageNumber=${page}&pageSize=${size}`,

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalElements);
      }
    }
  );

  const { data: tagIdentifierResponse } = useTourQuery(
    ['tag_identifier'],
    `/tourIdentifiers/active`
  );

  const { data: countryResponse } = useTourQuery(
    ['country'],
    `/tourCountries/active`
  );

  // Location submit form
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    resetField,
    control,
    watch,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(locationSetupScheme),
    defaultValues: initialFormData
  });

  const { fields: tagSortFields, append: appendSortTag, remove: removeSortTag } = useFieldArray({
    control,
    name: 'locationTagSorts',
  });

  const convertToFormData = async (poiImages, locationImages, jsonObject) => {
    const formData = new FormData();

    formData.append('request', JSON.stringify(jsonObject, null, 2));

    if (!!poiImages && Array.isArray(poiImages)) {
      poiImages.forEach((item) => {
        const fileInputName = 'files';
        if (item instanceof File) {
          formData.append(fileInputName, item);
        }
      });
    }

    if (!!locationImages && Array.isArray(locationImages)) {
      locationImages.forEach((item) => {
        const fileInputName = 'locationImages';
        if (item instanceof File) {
          formData.append(fileInputName, item);
        }
      });
    }

    return formData;
  };

  const onSubmit = (data) => {
    const { pointsOfInterests = [], locationContents = [] } = data;
    const poiImages = pointsOfInterests?.reduce((acc, item) => {
      const content = item?.pointsOfInterestContents || [];
      return acc.concat(content.map((contentItem) => contentItem?.file));
    }, []);
    const locationImages = locationContents.map(
      (contentItem) => contentItem?.file
    );

    const sanitizedJsonObject = removeFilePropertiesFromJSON(data);

    convertToFormData(poiImages, locationImages, sanitizedJsonObject).then(
      (converted) => {
        if (locationSetupId) {
          locationUpdateMutate(converted);
        } else {
          locationCreateMutate(converted);
        }
      }
    );
  };
  const removeFilePropertiesFromJSON = (jsonData) => {
    const removeFileProperties = (item) => {
      const newItem = { ...item };
      for (const key in newItem) {
        if (key === 'file') {
          delete newItem[key];
        }
      }
      return newItem;
    };

    const removeFilePropertiesFromNestedJson = (item) => {
      const cleanedItem = { ...item };
      cleanedItem.pointsOfInterestContents =
        cleanedItem.pointsOfInterestContents.map(removeFileProperties);
      return cleanedItem;
    };

    const cleanedData = {
      pointsOfInterests: jsonData.pointsOfInterests?.map(
        removeFilePropertiesFromNestedJson
      ),
      locationContents: jsonData.locationContents?.map(removeFileProperties),
      countryId: jsonData.countryId,
      isActive: jsonData.isActive,
      weather: jsonData.weather,
      locationMapLink: jsonData.locationMapLink,
      longitude: jsonData.longitude,
      latitude: jsonData.latitude,
      localLanguage: jsonData.localLanguage,
      localCurrency: jsonData.localCurrency,
      description: jsonData.description,
<<<<<<< HEAD
      locationName: jsonData.locationName
=======
      locationName: jsonData.locationName,
      locationTagSorts: jsonData.locationTagSorts
>>>>>>> main
    };

    return cleanedData;
  };

  const updateHandler = async (data) => {
<<<<<<< HEAD
=======
    setShowPointOfInterest(true);
    setInitialFormData(data);
    setLocationSetupId(data.id);
>>>>>>> main
    setValue('locationName', data.locationName);
    setValue('description', data.description);
    setValue('latitude', data.latitude);
    setValue('longitude', data.longitude);
    setValue('locationMapLink', data.locationMapLink);
    setValue('localCurrency', data.localCurrency);
    setValue('localLanguage', data.localLanguage);
    setValue('weather', data.weather);
    setValue('isActive', data.isActive);
    setValue('countryId', data.countryId);
<<<<<<< HEAD
    setTogglePointOfInterest(true);
    setInitialFormData(data);
    setLocationSetupId(data?.id);
=======

    if (data.locationTagSorts && Array.isArray(data.locationTagSorts)) {
      if (data.locationTagSorts.length > 0) {
        tagSortFields.pop();
      }
      data.locationTagSorts.map((item, index) => {
        tagSortFields.push(item);
        setValue(`locationTagSorts[${index}].tagIdentifierId`, item.tagIdentifierId);
        setValue(`locationTagSorts[${index}].sortOrder`, item.sortOrder);
      })
    }

    const promises = [];
>>>>>>> main

    if (data?.pointsOfInterests && Array.isArray(data?.pointsOfInterests)) {
      setLoadingState((prev) => ({ ...prev, pointsOfInterestContents: true }));

      const poiPromise = data.pointsOfInterests.map(
        async (item, parentIndex) => {
          setValue(`pointsOfInterests[${parentIndex}].poiName`, item.poiName);
          setValue(
            `pointsOfInterests[${parentIndex}].description`,
            item.description
          );
          setValue(`pointsOfInterests[${parentIndex}].isActive`, item.isActive);
          setValue(`pointsOfInterests[${parentIndex}].id`, item.id);

          if (
            item.pointsOfInterestContents &&
            Array.isArray(item.pointsOfInterestContents)
          ) {
            const contentPromises = item.pointsOfInterestContents.map(
              async (content, index) => {
                try {
                  const response = await fetch(content?.path);
                  const blob = await response.blob();
                  const urlObj = new URL(content?.path);
                  const fileName = urlObj.pathname.split('/').pop();
                  const existingFile = new File([blob], fileName);

                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.path`,
                    existingFile?.name
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.file`,
                    existingFile
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.id`,
                    content?.id
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.position`,
                    content?.position
                  );
                  setValue(
                    `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`,
                    content?.videoLink
                  );
                } catch (error) {
                  toast.error('Image Loading Failed');
                }
              }
            );

            // Wait for all contentPromises to resolve before continuing
            await Promise.all(contentPromises);
          }
        }
      );
      await Promise.all(poiPromise);
      setLoadingState((prev) => ({
        ...prev,
        pointsOfInterestContents: false
      }));
    }

    if (data?.locationContents && Array.isArray(data?.locationContents)) {
      setLoadingState((prev) => ({ ...prev, locationContents: true }));

      const locContentPromise = data.locationContents.map(
        async (item, index) => {
          setValue(`locationContents[${index}].id`, item.id);
          setValue(`locationContents[${index}].position`, item.position);
          setValue(`locationContents[${index}].contentType`, item.contentType);
          setValue(`locationContents[${index}].mimeType`, item.mimeType);
          setValue(`locationContents[${index}].path`, item.path);
          setValue(`locationContents[${index}].isActive`, item.isActive);
          try {
            const response = await fetch(item.path);
            const blob = await response?.blob();
            const urlObj = new URL(item.path);
            const fileName = urlObj.pathname.split('/').pop();
            const existingFile = new File([blob], fileName);

            setValue(`locationContents[${index}].file`, existingFile);
          } catch (error) {
            toast.error('Image Loading Failed');
          }
        }
      );

      await Promise.all(locContentPromise);
      setLoadingState((prev) => ({ ...prev, locationContents: false }));
    }
  };

  useLayoutEffect(() => {
    if (state) {
      console.log(
        '🚀 ~ file: LocationSetup.jsx:20 ~ LocationSetup ~ state:',
        state
      );
      updateHandler(state);
    }
  }, [state]);

  const poiToggleHandler = () => {
    setTogglePointOfInterest((addPoi) => !addPoi);
  };

  const firstEmptyRow = [];

  return (
    <>
      <PageTitle
        activeMenu={'Location List / Location Setup'}
        motherMenu="Package"
        pageContent="Location Setup"
      />

      <div className="d-flex justify-content-end mt-2 mb-3">
        <button
          type="button"
          style={
            showLocationList
              ? {
                  backgroundColor: '#362465',
                  marginRight: '5px',
                  color: '#fff'
                }
              : {
                  backgroundColor: '#EAE0FF',
                  marginRight: '5px',
                  color: '#362465',
                  borderWidth: '2px',
                  borderColor: '#362465'
                }
          }
          className="btn mb-3"
          onClick={() => {
<<<<<<< HEAD
            navigate('/location/list');
=======
            setShowLocationList(!showLocationList);
            setShowPointOfInterest(false);
            setLocationSetupId(false);
            tagSortFields.length = 1;
            tagSortFields[0] = { tagIdentifierId: '', sortOrder: '' }
            reset();
>>>>>>> main
            refetch();
          }}>
          {'Back To List '}
        </button>
      </div>

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div ref={inputFormRef} />

          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">
                    {locationSetupId ? 'Update' : 'Add'} Location Info
                  </h4>
                </div>

                <div className="card-body">
                  <div className="form-validation">
                    <div className="row">
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="locationName"
                            className="col-lg-2 col-form-label">
                            Location Name
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-9">
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter location name"
                              {...register('locationName')}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.locationName?.message}
                              </p>
                            )}
                          </div>
                        </div>
<<<<<<< HEAD
                      </div>
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="description"
                            className="col-lg-2 col-form-label">
                            Description
                          </label>
                          <div className="col-lg-9">
                            <textarea
                              rows={3}
                              type="text"
                              className="form-txtarea form-control"
                              placeholder="Write Location description here"
                              {...register('description')}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.description?.message}
                              </p>
                            )}
=======
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label htmlFor="description" className="col-lg-2 col-form-label">
                              Description
                            </label>
                            <div className="col-lg-9">
                              <textarea
                                rows={5}
                                type="text"
                                className="form-txtarea form-control"
                                placeholder="Write Location description here"
                                {...register('description')}
                              />
                              {errors && <p className="text-danger m-0">{errors?.description?.message}</p>}
                            </div>
>>>>>>> main
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-12">
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="latitude">
                                Latitude
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Latitude"
                                  {...register('latitude')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors?.latitude?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="longitude">
                                Longitude
                              </label>

                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Longitude"
                                  {...register('longitude')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors?.longitude?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-12">
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="locationMapLink">
                                Location Map Link
                                <span className="text-danger ps-1">*</span>
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Map Link"
                                  {...register('locationMapLink')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {' '}
                                    {errors?.locationMapLink?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                htmlFor="localCurrency"
                                className="col-lg-4 col-form-label">
                                Local Currency
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Local Currency"
                                  {...register('localCurrency')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors?.localCurrency?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-xl-12">
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                htmlFor="localLanguage"
                                className="col-lg-4 col-form-label">
                                Language
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Local Language"
                                  {...register('localLanguage')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors?.localCurrency?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="weather">
                                Weather Information
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Enter Weather Information"
                                  {...register('weather')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors?.weatherInformation?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
<<<<<<< HEAD
                      </div>
                      <div className="col-xl-12">
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="tagIdentifierId">
                                Tag Identifier
                              </label>
                              <div className="col-lg-6">
                                <select
                                  className="form-select"
                                  defaultValue=""
                                  {...register('tagIdentifierId')}>
                                  <option value="">--Select--</option>
                                  {tagIdentifierResponse?.map((item) => (
                                    <option key={item.id} value={item.id}>
                                      {item.name}
                                    </option>
                                  ))}
                                </select>
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors.tagIdentifierId?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="sortOrder">
                                Sort Order
                              </label>
                              <div className="col-lg-6">
                                <input
                                  type="number"
                                  step="1"
                                  className="form-control"
                                  placeholder="Enter sort order"
                                  {...register('sortOrder')}
                                />
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors.sortOrder?.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="tagIdentifierId">
                                Location Country
                                <span className="text-danger ps-1">*</span>
                              </label>
                              <div className="col-lg-6">
                                <select
                                  className="form-select"
                                  defaultValue={''}
                                  {...register('countryId')}>
                                  <option value={''}>--Select--</option>
                                  {countryResponse?.map((item) => (
                                    <option key={item.id} value={item.id}>
                                      {item.name}
                                    </option>
                                  ))}
                                </select>
                                {errors && (
                                  <p className="text-danger m-0">
                                    {errors.countryId?.message}
                                  </p>
                                )}
=======
                        <div className="col-xl-6">
                          <div className="form-group mb-3 row">
                            <label className="col-lg-4 col-form-label" htmlFor="countryId">
                              Location Country
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-6">
                              <select className="form-select" defaultValue={''} {...register('countryId')}>
                                <option value={''}>--Select--</option>
                                {countryResponse?.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.name}
                                  </option>
                                ))}
                              </select>
                              {errors && <p className="text-danger m-0">{errors.countryId?.message}</p>}
                            </div>
                          </div>
                        </div>
                        <div className="col-xl-6">
                          <div className="form-group mb-3 row align-items-center">
                            <label className="col-lg-4 col-form-label" htmlFor="isActive">
                              Status
                              <span className="text-danger ps-1">*</span>
                            </label>
                            <div className="col-lg-6">
                              <div className="form-check form-switch">
                                <input
                                  defaultChecked={getValues('isActive') != undefined ? getValues('isActive') : true}
                                  className="form-check-input"
                                  type="checkbox"
                                  role="switch"
                                  id="isActive"
                                  {...register('isActive')}
                                  onClick={() => setLocationStatus(!locationStatus)}
                                />
                                <label htmlFor="isActive" className="form-check-label mx-2">
                                  {getValues('isActive') == true ? 'Active' : 'Inactive'}
                                </label>
>>>>>>> main
                              </div>
                            </div>
                          </div>
                        </div>
<<<<<<< HEAD
                      </div>
                      <div className="col-xl-12">
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="isActive">
                                Status
                                <span className="text-danger ps-1">*</span>
                              </label>
                              <div className="col-lg-6">
                                <div className="form-check form-switch">
                                  <input
                                    defaultChecked={
                                      getValues('isActive') != undefined
                                        ? getValues('isActive')
                                        : true
                                    }
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    id="isActive"
                                    {...register('isActive')}
                                    onClick={() =>
                                      setLocationStatus(!locationStatus)
                                    }
                                  />
                                  <label
                                    htmlFor="isActive"
                                    className="form-check-label mx-2">
                                    {getValues('isActive') == true
                                      ? 'Active'
                                      : 'Inactive'}
                                  </label>
=======
                        <div className={`col-xl-12 border border-2 rounded pt-3 mb-3 ${tagSortFields.length > 0 ? '' : 'd-none'}`}>
                          {tagSortFields.map((field, index) => (
                            <div key={index} className="row mb-3">
                              <div className="col-xl-5">
                                <div className="form-group row">
                                  <label className="col-lg-4 col-form-label"
                                         htmlFor={`locationTagSorts.${index}.tagIdentifierId`}>
                                    Tag Identifier
                                  </label>
                                  <div className="col-lg-7 offset-1" style={{paddingLeft: '7px'}}>
                                    <select className="form-select"
                                            defaultValue=""
                                            {...register(`locationTagSorts.${index}.tagIdentifierId`)}>
                                      <option value="">--Select--</option>
                                      {tagIdentifierResponse?.map((item) => (
                                        <option key={item.id} value={item.id}>
                                          {item.name}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
>>>>>>> main
                                </div>
                              </div>
                              <div className="col-xl-5 offset-1">
                                <div className="form-group row">
                                  <label className="col-lg-4 col-form-label"
                                         htmlFor={`locationTagSorts.${index}.sortOrder`}>
                                    Sort Order
                                  </label>
                                  <div className="col-lg-7 offset-1" style={{paddingLeft: '7px'}}>
                                    <input
                                      type="number"
                                      step="1"
                                      className="form-control"
                                      placeholder="Enter sort order"
                                      {...register(`locationTagSorts.${index}.sortOrder`)}
                                    />
                                    {errors && <p className="text-danger m-0">{errors.locationTagSorts?.[index]?.sortOrder?.message}</p>}
                                  </div>
                                </div>
                              </div>
                              <div className="text-end col-xl-1">
                                <button type="button"
                                        className="btn btn-lg btn-success shadow px-2 py-0"
                                        onClick={() => appendSortTag({ tagIdentifierId: '', sortOrder: '' })}>
                                  <i className="bi bi-plus-circle-fill"></i>
                                </button>
                                <button type="button"
                                        className="btn btn-lg btn-danger shadow px-2 py-0 ms-2"
                                        onClick={() => {
                                          if (index > 0) {
                                            removeSortTag(index)
                                          } else {
                                            if (tagSortFields.length == 1) {
                                              resetField(`locationTagSorts.${index}.tagIdentifierId`)
                                              resetField(`locationTagSorts.${index}.sortOrder`)
                                            } else {
                                              removeSortTag(index)
                                            }
                                          }
                                        }}>
                                  <i className="bi bi-trash-fill"></i>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Fragment>

        <Fragment>
          <div className="card">
            {loadingState.locationContents ? (
              <CustomLoader />
            ) : (
              <Fragment>
                <div className="card-header">
                  <h4 className="card-title">
                    {locationSetupId ? 'Update' : 'Upload'} Location Image
                  </h4>
                </div>
                <div className="py-2 px-4">
                  <LocationImageTable
                    register={register}
                    getValues={getValues}
                    setValue={setValue}
                    setError={setError}
                    watch={watch}
                    control={control}
                    errors={errors}
                    clearErrors={clearErrors}
                  />
                </div>
              </Fragment>
            )}
          </div>
        </Fragment>
        <Fragment>
          <div ref={inputFormRef} />

          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {locationSetupId ? 'Update' : 'Add'} Point of Interest
              </h4>

              <div className="form-check form-switch">
                <input
                  onChange={poiToggleHandler}
                  value={true}
                  id="isActive"
                  className="form-check-input"
                  role="switch"
                  type="checkbox"
                  checked={togglePointOfInterest}
                />
              </div>
            </div>

            {/* fragment for points of interest */}

            {togglePointOfInterest && (
              <div className="form-group mb-3 row mt-2">
                {loadingState.pointsOfInterestContents ? (
                  <CustomLoader />
                ) : (
                  <PointsOfInterest
                    setAddPoi={setTogglePointOfInterest}
                    getValues={getValues}
                    errors={errors}
                    register={register}
                    setValue={setValue}
                    watch={watch}
                    control={control}
                    pointsOfInterests={firstEmptyRow}
                  />
                )}
              </div>
            )}
          </div>
        </Fragment>
        <div className="form-group mb-3 row gap-2">
          <div className="col-lg-8 ms-auto d-flex justify-content-end gap-1">
            {!locationSetupId ? (
              <button
                type="submit"
                className="btn"
                style={{ backgroundColor: '#362465', color: 'white' }}>
                Save Location
              </button>
            ) : (
              <button
                type="submit"
                className="btn"
                style={{ backgroundColor: '#362465', color: 'white' }}>
                Update
              </button>
            )}
            {locationSetupId && (
              <button
                type="button"
                className="btn btn-info"
                onClick={() => {
                  updateHandler(initialFormData);
                }}>
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                locationSetupId ? setShowLocationList(true) : reset();
              }}
              className="btn btn-danger">
              {locationSetupId ? 'Cancel' : 'Reset'}
            </button>
          </div>
        </div>
      </form>
    </>
  );
};
