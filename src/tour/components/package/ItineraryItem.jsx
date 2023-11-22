import FormLabel from '$tour-components/common/FormLabel';
import {
  CustomEditor,
  CustomInput,
  CustomSelect
} from '$tour-components/hook-form-components/index';
import React, { useEffect } from 'react';
import PackageImageTable from './PackageImageTable';

const ItineraryItem = ({
  control,
  setValue,
  watch,
  totalDays,
  itineraryElements,
  index,
  remove,
  fieldsLength,
  isLoadingContent
}) => {
  useEffect(() => {
    if (!itineraryElements?.length) return;
    const defaultData = watch(`itineraries.${index}.itineraryElementId`);
    setValue(`itineraries.${index}.itineraryElementId`, defaultData);
  }, [itineraryElements]);
  return (
    <section className="card shadow-sm rounded my-5">
      <div className="d-flex justify-content-between align-items-center p-2">
        <h3>Itinerary {index + 1 < 10 ? `0${index + 1}` : index + 1}</h3>
        <button
          className="btn btn-danger"
          disabled={fieldsLength === 1}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </div>
      <div className="p-2">
        <div className="row mb-3">
          <div className="col-lg-6">
            <CustomSelect
              control={control}
              name={`itineraries.${index}.itineraryDay`}
              options={Array.from({ length: totalDays ?? 1 }, (_, i) => ({
                value: i + 1,
                label: i + 1
              }))}
              label="Select Day"
              isRequired
            />
          </div>

          <div className="col-lg-6">
            <CustomInput
              name={`itineraries.${index}.itineraryTitle`}
              control={control}
              placeholder="Enter Tour Code"
              label="Itinerary Tittle"
              isRequired
            />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-lg-6">
            <CustomSelect
              name={`itineraries.${index}.itineraryElementId`}
              control={control}
              options={
                itineraryElements?.length
                  ? itineraryElements.map((item) => ({
                      value: item?.id,
                      label: item?.displayName
                    }))
                  : []
              }
              label="Element"
              isRequired
            />
          </div>

          <div className="col-lg-6">
            <div className="row">
              <div className="col-lg-4">
                <FormLabel title="Time" required />
              </div>
              <div className="col-lg-8">
                <div className="row">
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.startTime`}
                      type="time"
                      hideLabel
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.endTime`}
                      type="time"
                      hideLabel
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-lg-12">
            <div className="form-group mb-3">
              <label className="col-form-label">Itinerary Description</label>
              <div className="">
                <CustomEditor
                  control={control}
                  name={`itineraries.${index}.description`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 relative">
        {isLoadingContent && (
          <div
            className="absolute top-1 left-0 w-100 h-100 text-white"
            style={{ background: 'rgba(0,0,0,0.4)' }}>
            Loading...
          </div>
        )}
        <PackageImageTable
          name={`itineraries.${index}.itineraryContents`}
          control={control}
          setValue={setValue}
          watch={watch}
          packageContent={{}}
        />
      </div>
    </section>
  );
};

export default ItineraryItem;
