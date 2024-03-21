import React, { useEffect, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';

import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomImageUpload,
  CustomInput,
  CustomInputWithUnit,
  CustomSelect
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import { generalSetupDefault, generalSetupSchema } from './GeneralSetupOptions';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import GeneralNearbyItem from './GeneralNearbyItem';
import { DevTool } from '@hookform/devtools';

const GeneralSetup = ({ property }) => {
  const [newLocation, setNewLocation] = useState(null);

  const { handleSubmit, setValue, control, setError } = useHookForm({
    schema: generalSetupSchema,
    defaultValues: generalSetupDefault
  });

  const [countryId, cityId, latitude, longitude] = useWatch({
    control,
    name: ['countryId', 'cityId', 'latitude', 'longitude']
  });

  // Queries
  const { data: propertyTypeData } = useGetQuery(
    ['property-type'],
    '/propertyTypes'
  );
  const { data: nearbyListData } = useGetQuery(
    ['nearbyList'],
    '/nearbyKeyAreas/dropdown'
  );
  const { data: countriesData } = useGetQuery(
    ['countries'],
    '/location/countryDropdown'
  );
  const { data: citiesData } = useGetQuery(
    ['cities'],
    '/location/cityDropdown',
    {
      enabled: !!countryId
    },
    {
      countryId
    }
  );
  const { data: locationsData } = useGetQuery(
    ['locations'],
    '/location/dropdownCountryCity',
    {
      enabled: !!countryId && !!cityId
    },
    {
      countryId,
      cityId
    }
  );

  const { mutate: PropertyMutation } = usePostMutation('/property', {
    onSuccess: () => console.log('property mutation success!')
  });

  const handleLocationCreate = (value, action, handler) => {
    if (action?.action == 'create') {
      setNewLocation([value]);
    }

    handler(value);
  };

  //   {
  //     message?: Message;
  //     type?: LiteralUnion<keyof RegisterOptions, string>;
  //     types?: MultipleFieldErrors;
  // }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'nearby'
  });

  //   actions
  const onSubmit = (data) => {
    // if (!data?.locationId?.id) {
    //   setError(
    //     'locationId',
    //     { message: 'Destination is required, if new click "Add Destination"' },
    //     { shouldFocus: true }
    //   );
    //   return;
    // }

    const { logo, ...form } = data;
    console.log({ logo, form });
    const formData = new FormData();
    formData.append(
      'request',
      JSON.stringify({
        ...form,
        locationId: form?.locationId?.id,
        logoPath: logo?.path,
        mapLink: `https://www.google.com/maps/search/?api=1&query=${form?.latitude},${form?.longitude}`
      })
    );
    formData.append('logoImage', logo, logo?.path);

    PropertyMutation(formData);
  };

  useEffect(() => {
    if (!property) return;
    setValue('name', property?.label);
  }, [property]);

  return (
    <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
      <section className="mb-5">
        <h4>Property Details</h4>
        <hr />

        <div className="row">
          <div className="col-lg-6 d-flex flex-column gap-3">
            <CustomInput
              control={control}
              name="name"
              label="Property Name"
              placeholder="Property name"
              isRequired
              isLabelCenter
              conditions={{ disabled: true }}
            />
            <CustomSelect
              control={control}
              name="propertyTypeId"
              label="Property Type"
              placeholder="Select property type"
              options={propertyTypeData}
              isLabelCenter
              isRequired
            />
            <CustomSelect
              control={control}
              name="startRating"
              label="Property Rating"
              placeholder="Property rating"
              isLabelCenter
              options={[
                { label: 1, value: 1 },
                { label: 2, value: 2 },
                { label: 3, value: 3 },
                { label: 4, value: 4 },
                { label: 5, value: 5 }
              ]}
            />
          </div>
          <div className="col-lg-6 d-flex flex-column gap-3">
            <CustomInput
              control={control}
              name="description"
              label="Description"
              placeholder="Enter a description..."
              isMultiline
              position="3"
              isLabe
              conditions={{ rows: 6 }}
            />
          </div>
        </div>
      </section>

      <section className="mb-5">
        <h4>Property Specifications</h4>
        <hr />
        <div className="row gy-5">
          <div className="col-lg-4 d-flex flex-column gap-3">
            <CustomInput
              control={control}
              name="numberOfFloor"
              label="Total Number of Floors"
              placeholder="Total number of floors"
              type="number"
              isNumberLeftAlign
              isLabelCenter
              position="6"
            />
          </div>
          <div className="col-lg-4 d-flex flex-column gap-3">
            <CustomInput
              control={control}
              name="numberOfRoom"
              label="Total Number of Rooms"
              placeholder="Total number of rooms"
              type="number"
              position="6"
              isNumberLeftAlign
              isLabelCenter
            />
          </div>
          <div className="col-lg-4 d-flex flex-column gap-3">
            <CustomImageUpload
              control={control}
              name="logo"
              label="Property Logo"
              btnText="Browse Logo"
              isRequired
              isLabelCenter
              cardSize="100%/150px"
              imageViewStyles={{ maxHeight: '350px', overflowY: 'scroll' }}
            />
          </div>
        </div>
      </section>

      <section className="mb-5">
        <h4>Nearby of Attractions/Checkpoints</h4>
        <hr />
        {fields.map((item, index) => (
          <GeneralNearbyItem
            key={item.id}
            control={control}
            index={index}
            remove={remove}
            nearbyListData={nearbyListData}
          />
        ))}
        <div className="d-flex justify-content-end my-2">
          <button className="btn btn-primary" type="button" onClick={append}>
            Add New
          </button>
        </div>
      </section>

      <section className="mb-5">
        <h4>Location Details</h4>
        <hr />
      </section>

      <div className="row">
        <div className="col-lg-6 d-flex flex-column gap-3">
          <CustomSelect
            control={control}
            name="countryId"
            options={countriesData}
            label="Country"
            isRequired
            isLabelCenter
          />
          <CustomSelect
            control={control}
            name="cityId"
            options={citiesData}
            label="District"
            isRequired
            isLabelCenter
          />
          <CustomInput
            control={control}
            name="address"
            label="Area"
            placeholder="Area"
            isRequired
            isLabelCenter
          />
          <CustomInput
            control={control}
            name="road"
            label="Road/Village/thana"
            placeholder="Road/Village/Thana"
            isLabelCenter
          />
          <CustomInput
            control={control}
            name="latitude"
            label="Latitude"
            placeholder="Latitude"
            isRequired
            isLabelCenter
          />
          <CustomInput
            control={control}
            name="longitude"
            label="Longitude"
            placeholder="Longitude"
            isRequired
            isLabelCenter
          />
        </div>
        <div className="col-lg-6 d-flex flex-column gap-3">
          <div>
            <CustomAdvanceSelect
              control={control}
              name="locationId"
              options={locationsData}
              label="Destination"
              onChange={handleLocationCreate}
              isRequired
              isCreatable
              isLabelCenter
            />
            <div className="d-flex justify-content-between">
              <div className="d-flex  align-items-center gap-2 text-muted">
                <i className="material-icons d-block">info</i>
                <p className="mb-0">Create a new destination if isn’t listed</p>
              </div>
              <button className="btn btn-primary my-2">Add</button>
            </div>
            {newLocation && (
              <div className="d-flex justify-content-end mt-2">
                <button className="btn btn-outline-primary" type="button">
                  Add Destination
                </button>
              </div>
            )}
          </div>
          <div className="row h-100">
            <div className="col-4">
              <FormLabel title="Map Location" />
            </div>
            <div className="col-8">
              <div className="d-flex justify-content-center align-items-center border border-primary rounded h-100 overflow-hidden">
                {!!latitude && !!longitude ? (
                  <MapContainer
                    center={[latitude, longitude]}
                    zoom={13}
                    scrollWheelZoom={true}
                    style={{ minHeight: '100%', minWidth: '100%' }}>
                    <TileLayer
                      // attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[latitude, longitude]}>
                      <Popup>{property?.label}</Popup>
                    </Marker>
                  </MapContainer>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end align-items-center mt-5">
        <button type="submit" className="btn btn-primary">
          Submit
        </button>
      </div>
      <DevTool control={control} placement="top-left" />
    </form>
  );
};

export default GeneralSetup;

