import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomLoader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePostMutation,
  usePutFormData
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import ImageDropzone from '../../../shared/components/ImageDropzone';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomConfirmationCheck,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import PointsOfInterest from '../dynamic-point-of-interest-form/pointOfInterestForm.component';
import locationSetupSchema from './LocationSchema';
import LocationTagSorts from './LocationTagSorts';

export const LocationSetup = () => {
  const { state } = useLocation();

  const { data: singleLocationData, refetch: singleLocationRefetch } =
    useGetQuery(['individual_location'], `/locations/${state}`);
  const navigate = useNavigate();
  const [togglePointOfInterest, setTogglePointOfInterest] = useState(false);
  const [locationSetupId, setLocationSetupId] = useState(null);
  const [countryId, setCountryId] = useState(
    singleLocationData?.country?.id ?? ''
  );
  const [loadingState, setLoadingState] = useState({
    // locationContents: false,
    pointsOfInterestContents: false
  });
  const inputFormRef = useRef(null);
  const initialData = {
    locationName: '',
    locationCode: '',
    isActive: true,
    locationTagSorts: [{ tagIdentifierId: '', sortOrder: '' }],
    cityId: null,
    countryId: {},
    locationImage: null,
    pointsOfInterests: []
  };
  const [initialFormData, setInitialFormData] = useState(
    singleLocationData ? singleLocationData : initialData
  );
  const [locationTagSorts, setLocationTagSorts] = useState([]);

  // Location submit form
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    watch,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(locationSetupSchema),
    defaultValues: initialFormData
  });

  // location create mutation
  const { mutate: locationCreateMutate, isLoading: locationCreateLoading } =
    usePostMutation('/locations', {
      onSuccess: (res) => {
        setLocationSetupId(res?.data?.data?.id);
        setInitialFormData(res?.data?.data);
        setValue('locationCode', res?.data?.data?.code);
      }
    });

  // location update mutation
  const { mutate: locationUpdateMutate, isLoading: locationUpdateLoading } =
    usePutFormData({
      apiEndPoint: `/locations/${locationSetupId}`,
      options: {
        onSuccess: (res) => {
          setInitialFormData(res?.data?.data);
          setValue('locationCode', res?.data?.data?.code);
        }
      }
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
    enabled: !!countryId,
    select: (res) =>
      res.map((item) => ({ label: item?.cityName, value: item?.id })),
    onSuccess: (res) => {
      if (!singleLocationData) return;

      setValue(
        'cityId',
        res?.find((i) => i.value === singleLocationData?.city.id)
      );
    }
  });

  const convertToFormData = async (poiImages, locationImage, jsonObject) => {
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

    if (locationImage instanceof File) {
      formData.append('locationImage', locationImage);
    }

    return formData;
  };

  const onSubmit = (data) => {
    const { pointsOfInterests = [] } = data;

    // const filteredLocationContents = locationContents.filter(
    //   (content) => content.position && content.path
    // );

    const poiImages = pointsOfInterests.reduce((acc, item) => {
      const content = item?.pointsOfInterestContents || [];
      return acc.concat(content.map((contentItem) => contentItem?.file));
    }, []);

    const locationImage = data.locationImage?.file;

    delete data.locationTagSorts;
    delete data.locationImage;

    const filteredObject = {
      ...data,
      // locationContents: filteredLocationContents,
      cityId: data?.cityId?.value
    };

    const sanitizedJsonObject = removeFilePropertiesFromJSON(filteredObject);

    convertToFormData(poiImages, locationImage, sanitizedJsonObject).then(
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
      // locationImage: jsonData.locationImage
      //   ? removeFileProperties(jsonData.locationImage)
      //   : null,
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
      locationTagSorts: jsonData.locationTagSorts,
      code: jsonData.locationCode
    };

    return cleanedData;
  };

  const updateHandler = async (data) => {
    setLocationSetupId(data.id);
    setValue('locationName', data.locationName);
    setValue('locationCode', data.code);
    setValue('description', data.description);
    setValue('latitude', data.latitude);
    setValue('longitude', data.longitude);
    setValue('locationMapLink', data.locationMapLink);
    setValue('localCurrency', data.localCurrency);
    setValue('localLanguage', data.localLanguage);
    setValue('weather', data.weather);
    setValue('isActive', data.isActive);
    setValue('countryId', data?.country?.id);
    setValue('locationImage.file', null);
    setCountryId(data?.country?.id);
    const transformedCity = {
      label: `${data.city.cityName}(${data.city.cityCode})`,
      value: data.city.id
    };

    setValue('cityId', transformedCity);

    if (data.locationTagSorts && Array.isArray(data.locationTagSorts)) {
      setLocationTagSorts(data.locationTagSorts);
    }
    if (data?.path) {
      try {
        const response = await fetch(data.path);
        const blob = await response?.blob();
        const urlObj = new URL(data.path);
        const fileName = urlObj.pathname.split('/').pop();
        const existingFile = new File([blob], fileName);
        setValue('locationImage.file', existingFile);
      } catch (error) {
        console.error('Image Loading Failed', error);
      }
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
                  // setValue(
                  //   `pointsOfInterests.${parentIndex}.pointsOfInterestContents.${index}.videoLink`,
                  //   content?.videoLink
                  // );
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

  const handleCountryChange = (e, handler) => {
    setCountryId(e.target.value);
    setValue('cityId', '');
    handler(e);
  };

  useEffect(() => {
    if (singleLocationData) {
      updateHandler(singleLocationData);
    }
  }, [singleLocationData, tagIdentifierResponse, countryResponse]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'pointsOfInterests'
  });

  const poiToggleHandler = () => {
    setTogglePointOfInterest((addPoi) => !addPoi);

    if (
      singleLocationData
        ? singleLocationData.pointsOfInterests.length === 0
        : fields.length === 0
    ) {
      append({
        poiName: '',
        description: '',
        isActive: true,
        pointsOfInterestContents: [
          {
            file: null,
            position: ''
            // videoLink: ''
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

      <form onSubmit={handleSubmit(onSubmit)}>
        <div ref={inputFormRef} />

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <AppCardHeader
                title={`${locationSetupId ? 'Update' : 'Create'} Location Info`}
              />

              <div className="card-body">
                <div className="form-validation">
                  {/* <div className="form-group mb-3 row col-lg-8">
                    <CustomInput
                      isRequired
                      position="3/9"
                      name="locationName"
                      control={control}
                      label="Location Name"
                      placeholder="Enter location name"
                      handleChange={handleCountryChange}
                    />
                  </div> */}

                  <div className="row col-lg-12">
                    <div className="col-lg-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          isRequired
                          position="4/8"
                          name="locationName"
                          control={control}
                          label="Location Name"
                          placeholder="Enter location name"
                          handleChange={handleCountryChange}
                        />
                      </div>
                    </div>

                    <div className="col-lg-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          isRequired
                          position="4/8"
                          name="locationCode"
                          control={control}
                          label="Location Code"
                          placeholder="Enter location code"
                          // handleChange={handleCountryChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="form-group mb-3 row col-lg-12">
                      <CustomInput
                        position="2/10"
                        isMultiline
                        name="description"
                        control={control}
                        label="Description"
                        placeholder="Write Location description here"
                        handleChange={handleCountryChange}
                      />
                    </div>

                    <div className="row col-lg-12">
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <CustomSelect
                            isRequired
                            name="countryId"
                            control={control}
                            label="Location Country"
                            placeholder="Select Country"
                            options={
                              countryResponse?.length > 0
                                ? countryResponse?.map((item) => ({
                                    label: item?.name,
                                    value: item?.id
                                  }))
                                : []
                            }
                            handleChange={handleCountryChange}
                          />
                        </div>
                      </div>
                      <div className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <CustomAdvanceSelect
                            isRequired
                            control={control}
                            name="cityId"
                            label="City"
                            options={cityResponse}
                            placeholder="Select A City"
                            // inlineLabel={false}

                            // conditions={{
                            //   getOptionLabel: (option) => option?.label,
                            //   getOptionValue: (option) => option?.value,
                            //   isClearable: true
                            // }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="row col-lg-12">
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            name="localLanguage"
                            control={control}
                            label="Language"
                            placeholder="Enter Local Language"
                          />
                        </div>
                      </div>
                      <div className="col-xl-6">
                        <div className="form-group mb-3 row">
                          <CustomInput
                            name="weather"
                            control={control}
                            label="Weather Information"
                            placeholder="Enter Weather Information"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="row col-lg-12">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          name="latitude"
                          control={control}
                          label="Latitude"
                          placeholder="Enter Latitude"
                        />
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          name="longitude"
                          control={control}
                          label="Longitude"
                          placeholder="Enter Longitude"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row col-lg-12">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          isRequired
                          name="locationMapLink"
                          control={control}
                          label="Location Map Link"
                          placeholder="Enter Map Link"
                        />
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <CustomInput
                          name="localCurrency"
                          control={control}
                          label="Local Currency"
                          placeholder="Enter Local Currency"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="row col-lg-6">
                      <div className="col-lg-4">
                        <FormLabel required={true} title="Location Image" />
                      </div>
                      <div className="col-lg-8">
                        <ImageDropzone
                          control={control}
                          aspectRatioInfo={'16/9'}
                          registerName={`locationImage.file`}
                          setValue={setValue}
                          accept={{
                            'image/jpeg': [],
                            'image/png': [],
                            'image/webp': [],
                            'image/svg': ['.svg']
                          }}
                          filePathName={`locationImage.path`}
                          widthInfo={'300px'}
                        />
                      </div>
                    </div>
                    <div className="row col-lg-6 mx-1">
                      <CustomConfirmationCheck
                        label="Status"
                        name="isActive"
                        type="switch"
                        control={control}
                        inlineLabel={true}
                        // hideLabel={true}
                        isSwitchSingleItem={true}
                        defaultValue={true}
                        options={[
                          { label: 'Active', value: true },
                          { label: 'Inactive', value: false }
                        ]}
                        fieldName="location"
                      />
                    </div>
                  </div>

                  <div
                    className={`row border border-1 rounded pb-0 pt-2 ${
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

        <div ref={inputFormRef} />

        <div className="card">
          <AppCardHeader
            className="border"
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
                  fields={fields}
                  append={append}
                  remove={remove}
                />
              )}
            </div>
          )}
        </div>

        <div className="form-group mb-3 row gap-2">
          <div className="col-lg-8 ms-auto d-flex justify-content-end gap-1">
            <CustomSubmit
              isUpdateMood={locationSetupId}
              isLoading={locationCreateLoading || locationUpdateLoading}
              onReset={() => {
                updateHandler(initialFormData);
                if (!locationSetupId) {
                  setTogglePointOfInterest(false);
                  reset(initialData);
                }
              }}
              onUpdate={() => {
                navigate('/location-list');
              }}
            />
          </div>
        </div>
      </form>
    </>
  );
};

