import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomLoader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePostMutation,
  usePutFormData
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import LocationImageTable from '../dynamic-image-table/LocationImageTable';
import PointsOfInterest from '../dynamic-point-of-interest-form/pointOfInterestForm.component';
import locationSetupScheme from './LocationSchema';
import LocationTagSorts from './LocationTagSorts';

export const LocationSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [togglePointOfInterest, setTogglePointOfInterest] = useState(false);
  const [locationSetupId, setLocationSetupId] = useState(null);
  const [countryId, setCountryId] = useState(state?.country?.id ?? '');
  const [locationStatus, setLocationStatus] = useState(true);
  const [loadingState, setLoadingState] = useState({
    locationContents: false,
    pointsOfInterestContents: false
  });
  const inputFormRef = useRef(null);
  const initialData = {
    locationName: '',
    isActive: true,
    pointsOfInterests: [],
    locationTagSorts: [{ tagIdentifierId: '', sortOrder: '' }]
  };
  const [initialFormData, setInitialFormData] = useState(initialData);
  const [locationTagSorts, setLocationTagSorts] = useState([]);

  // location create mutation
  const { mutate: locationCreateMutate } = usePostMutation('/locations', {
    onSuccess: (res) => {
      setLocationSetupId(res?.data?.data?.id);
    }
  });

  // location update mutation
  const { mutate: locationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutFormData({
      apiEndPoint: `/locations/${locationSetupId}`
    });

  const { data: tagIdentifierResponse, refetch } = useGetQuery(
    ['tag_identifier'],
    `/tagIdentifiers/forLocation`
  );

  //country api
  const { data: countryResponse } = useGetQuery(
    ['country'],
    `/tourCountries/active`
  );

  //city api
  const {
    data: cityResponse,
    refetch: cityRefetch,
    isLoading: cityIsLoading
  } = useGetQuery([`city + ${countryId}`], `/tourCities/${countryId}`, {
    enabled: !!countryId
  });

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

    const filteredLocationContents = locationContents.filter(
      (content) => content.position && content.path
    );

    const poiImages = pointsOfInterests.reduce((acc, item) => {
      const content = item?.pointsOfInterestContents || [];
      return acc.concat(content.map((contentItem) => contentItem?.file));
    }, []);

    const locationImages = filteredLocationContents.map(
      (contentItem) => contentItem?.file
    );

    delete data.locationTagSorts;

    const filteredObject = {
      ...data,
      locationContents: filteredLocationContents
    };

    const sanitizedJsonObject = removeFilePropertiesFromJSON(filteredObject);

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
      cityId: jsonData.cityId,
      isActive: jsonData.isActive,
      weather: jsonData.weather,
      locationMapLink: jsonData.locationMapLink,
      longitude: jsonData.longitude,
      latitude: jsonData.latitude,
      localLanguage: jsonData.localLanguage,
      localCurrency: jsonData.localCurrency,
      description: jsonData.description,
      locationName: jsonData.locationName,
      locationTagSorts: jsonData.locationTagSorts
    };

    return cleanedData;
  };

  const updateHandler = async (data) => {
    setLocationSetupId(data.id);
    setValue('locationName', data.locationName);
    setValue('description', data.description);
    setValue('latitude', data.latitude);
    setValue('longitude', data.longitude);
    setValue('locationMapLink', data.locationMapLink);
    setValue('localCurrency', data.localCurrency);
    setValue('localLanguage', data.localLanguage);
    setValue('weather', data.weather);
    setValue('isActive', data.isActive);
    setValue('countryId', data?.country?.id);
    setCountryId(data?.country?.id);
    setValue('cityId', data?.city?.id);

    if (data.locationTagSorts && Array.isArray(data.locationTagSorts)) {
      setLocationTagSorts(data.locationTagSorts);
    }

    if (
      Array.isArray(data?.locationContents) &&
      data?.locationContents.length > 0
    ) {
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
            // toast.error('Image Loading Failed');
          }
        }
      );

      await Promise.all(locContentPromise);
      setLoadingState((prev) => ({ ...prev, locationContents: false }));
    }

    if (
      Array.isArray(data?.pointsOfInterests) &&
      data?.pointsOfInterests.length > 0
    ) {
      setLoadingState((prev) => ({ ...prev, pointsOfInterestContents: true }));
      setTogglePointOfInterest(true);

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
                  // toast.error('Image Loading Failed');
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
  };

  useEffect(() => {
    if (state) {
      updateHandler(state);
    }
  }, [state, tagIdentifierResponse, countryResponse]);

  useEffect(() => {
    if (state && watch('cityId')) {
      setValue('cityId', state?.city?.id);
      // setValue("countryId", state?.country?.id)
    }
  }, [state, cityResponse]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'pointsOfInterests'
  });

  const poiToggleHandler = () => {
    setTogglePointOfInterest((addPoi) => !addPoi);

    if (state ? state.pointsOfInterests.length === 0 : fields.length === 0) {
      append({
        poiName: '',
        description: '',
        isActive: true,
        pointsOfInterestContents: [
          {
            file: null,
            position: '',
            videoLink: ''
          }
        ]
      });
    }
  };

  const firstEmptyRow = [];

  return (
    <>
      <PageTitle
        activeMenu={'Location List / Location Setup'}
        motherMenu="Location"
      />

      <div className="d-flex justify-content-end align-items-center p-1">
        <CreateOrBackToList path="/location-list" type={'list'} />
      </div>

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div ref={inputFormRef} />

          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <AppCardHeader
                  title={`${locationSetupId ? 'Update' : 'Create'} Location Info`}
                />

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
                        <div className="col-xl-12">
                          <div className="form-group mb-3 row">
                            <label
                              htmlFor="description"
                              className="col-lg-2 col-form-label">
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
                              {errors && (
                                <p className="text-danger m-0">
                                  {errors?.description?.message}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="col-xl-12">
                          <div className="row">
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="countryId">
                                  Location Country
                                  <span className="text-danger ps-1">*</span>
                                </label>
                                <div className="col-lg-6">
                                  <select
                                    className="form-select"
                                    {...register('countryId', {
                                      onChange: (e) => {
                                        setCountryId(e.target.value);
                                        setValue('cityId', '');
                                      }
                                    })}>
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
                                </div>
                              </div>
                            </div>
                            <div className="col-xl-6">
                              <div className="form-group mb-3 row">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="cityId">
                                  City
                                  <span className="text-danger ps-1">*</span>
                                </label>
                                <div className="col-lg-6">
                                  <select
                                    className="form-select"
                                    // defaultValue={''}
                                    {...register('cityId')}>
                                    <option value="">--Select--</option>
                                    {cityResponse?.map((item) => (
                                      <option key={item?.id} value={item?.id}>
                                        {item?.cityName}
                                      </option>
                                    ))}
                                  </select>

                                  {errors && (
                                    <p className="text-danger m-0">
                                      {errors.cityId?.message}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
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
                                      {errors?.localLanguage?.message}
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
                        <div className="row">
                          <div className="col-xl-6">
                            <div className="form-group mb-3 row align-items-center">
                              <label
                                className="col-lg-4 col-form-label pe-none"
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
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`col-xl-12 border border-2 rounded pb-0 pt-2 ${
                          locationTagSorts.length > 0 ? '' : 'd-none'
                        }`}>
                        <LocationTagSorts
                          locationTagSorts={locationTagSorts}
                          tagIdentifierResponse={tagIdentifierResponse}
                        />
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
                <AppCardHeader
                  title={`${locationSetupId ? 'Update' : 'Upload'} Location Image`}
                />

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
            <AppCardHeader
              title={`${locationSetupId ? 'Update' : 'Create'} Point of Interest`}>
              <div className="form-check form-switch">
                <input
                  onChange={poiToggleHandler}
                  id="isActive"
                  className="form-check-input"
                  role="switch"
                  type="checkbox"
                  checked={togglePointOfInterest}
                />
              </div>
            </AppCardHeader>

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
                    clearErrors={clearErrors}
                    setError={setError}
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
                Save
              </button>
            ) : (
              <button
                type="submit"
                className="btn"
                disabled={locationUpdateLoading}
                style={{ backgroundColor: '#362465', color: 'white' }}>
                {locationUpdateLoading ? 'Updating' : 'Update'}
              </button>
            )}
            {locationSetupId && (
              <button
                type="button"
                className="btn btn-info"
                onClick={() => {
                  updateHandler(state);
                }}>
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                locationSetupId ? navigate('/location-list') : reset(),
                  setTogglePointOfInterest(false);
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
