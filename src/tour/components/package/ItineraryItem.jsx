import React from 'react';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

const ItineraryItem = ({
  control,
  totalDays,
  itineraryElements,
  index,
  remove
  // register,
  // setValue,
  // watch,
  // fieldsLength
}) => {
  // useEffect(() => {
  //   if (!itineraryElements?.length) return;
  //   const defaultData = watch(`itineraries.${index}.itineraryElementId`);
  //   setValue(`itineraries.${index}.itineraryElementId`, defaultData);
  // }, [itineraryElements]);

  return (
    <section className={`card shadow-sm rounded ${index ? 'my-5' : 'mb-5'}`}>
      <AppCardHeader
        className="p-3"
        title={`Itinerary ${index + 1 < 10 ? '0' + (index + 1) : index + 1}`}>
        <button className="btn btn-danger" onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </AppCardHeader>

      <div className="card-body p-3 mt-3">
        <div className="row mb-3">
          <div className="col-lg-6">
            <CustomSelect
              control={control}
              name={`itineraries.${index}.itineraryDay`}
              options={Array.from({ length: totalDays() ?? 1 }, (_, i) => ({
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
              placeholder="Enter itinerary title"
              label="Itinerary Title"
              isRequired
            />
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-lg-6">
            {/* <CustomSelect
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
            /> */}
            <CustomAdvanceSelect
              name={`itineraries.${index}.itineraryElements`}
              control={control}
              options={
                Array.isArray(itineraryElements)
                  ? itineraryElements.map((item) => ({
                      value: item?.id,
                      label: item?.displayName
                    }))
                  : []
              }
              label="Elements"
              isMultiSelect
              isRequired
            />
          </div>

          <div className="col-lg-6">
            <div className="row">
              <div className="col-lg-4">
                <FormLabel title="Time" />
              </div>
              <div className="col-lg-8">
                <div className="row">
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.startTime`}
                      type="time"
                      hideLabel
                      isClearable
                    />
                  </div>

                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.endTime`}
                      type="time"
                      hideLabel
                      isClearable
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CustomInput
          control={control}
          name={`itineraries.${index}.description`}
          label="Itinerary Description"
          isMultiline
          position="2"
          conditions={{ rows: 4 }}
        />
      </div>
    </section>
  );
};

export default ItineraryItem;

