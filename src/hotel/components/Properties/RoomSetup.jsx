import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import CustomTree from '../../../shared/hook-form-components/CustomTree';
import {
  bedDefaults,
  roomSetupFormDefaultValues as defaultValues,
  roomSetupFormSchema as schema
} from './RoomSetupFormOptions';

export const data = [
  {
    label: 'Safety & Security',
    checked: false,
    options: [{ label: '24 Hours Security', checked: true }]
  },
  {
    label: 'General',
    checked: false,
    options: [
      { label: 'Accessible Bathroom', checked: false },
      { label: 'Early Check-In', checked: false },
      { label: 'Gala Dinner', checked: false },
      { label: 'Lockers', checked: false },
      { label: 'Air Conditioning', checked: false },
      { label: 'Early Check-Out', checked: false },
      { label: 'Garden', checked: false },
      { label: 'No Alcohol', checked: false },
      { label: 'Check-In', checked: false },
      { label: 'Disability Friendly', checked: false },
      { label: 'Highchairs', checked: false },
      { label: 'Pay First', checked: false },
      { label: 'Check-Out', checked: false },
      { label: 'Elevator', checked: false },
      { label: 'ID Required', checked: false },
      { label: 'Smoke Detector', checked: false }
    ]
  },
  {
    label: 'Food & Drinks',
    checked: false,
    options: [
      { label: 'Accessible Bathroom', checked: false },
      { label: 'Early Check-In', checked: false },
      { label: 'Gala Dinner', checked: false },
      { label: 'Lockers', checked: false },
      { label: 'Air Conditioning', checked: false },
      { label: 'Early Check-Out', checked: false },
      { label: 'Garden', checked: false },
      { label: 'No Alcohol', checked: false },
      { label: 'Check-In', checked: false },
      { label: 'Disability Friendly', checked: false },
      { label: 'Highchairs', checked: false },
      { label: 'Pay First', checked: false },
      { label: 'Check-Out', checked: false },
      { label: 'Elevator', checked: false },
      { label: 'ID Required', checked: false },
      { label: 'Smoke Detector', checked: false }
    ]
  }
];

export const RoomSetup = () => {
  const { control, handleSubmit } = useForm({
    mode: 'all',
    defaultValues,
    resolver: yupResolver(schema)
  });

  const { append, fields: bedInputs } = useFieldArray({ name: 'bed', control });

  const onSubmit = handleSubmit((formData) => {});

  return (
    <form className="form-validate" onSubmit={onSubmit} noValidate>
      <div className="card">
        <div className="card-body">
          <div className="row gy-4">
            <div>
              <h4>Property Specifications</h4>
              <hr />
              <p className="text-muted">
                Please provide detailed information about each room, You can
                change the suggested name to your desired custom name. After you
                complete room registration you will still be able to make
                changes to your listing before it goes live.
              </p>
            </div>

            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="roomName"
                label="Room Name"
                placeholder="Room name"
                // position="3"
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="roomAttributes"
                label="Room Attributes"
                placeholder="Room attributes"
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="roomType"
                label="Room Type"
                placeholder="Room type"
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="roomView"
                label="Room View"
                placeholder="Room view"
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="numberOfThisRoom"
                label="Number of this Room"
                placeholder="Number of this room"
                type="number"
                isNumberLeftAlign
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="roomMeasurement"
                label="Room Measurement"
                placeholder="Room measurement"
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="rackRatePerNight"
                label="Rack Rate Per Night"
                placeholder="Rack rate per night"
                type="number"
                isRequired
                isNumberLeftAlign
              />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomCheck
                control={control}
                name="smokingPolicy"
                label="Smoking Policy"
                type="radio"
                options={[
                  { label: 'Yes', value: true },
                  { label: 'No', value: false }
                ]}
                inlineLabel
                isRequired
              />
            </div>
          </div>
          <div className="row gy-4">
            <div>
              <h4>Bed Description</h4>
              <hr />
              <p className="text-muted">
                Please provide detailed information about existing beds in a
                room. DO NOT include extra beds.
              </p>
            </div>

            {bedInputs.map((input, index) => (
              <>
                <div
                  key={input.id}
                  className="col-lg-6 d-flex flex-column gap-3">
                  <CustomInput
                    control={control}
                    name={`bed.${index}.type`}
                    label="Bed Type"
                    placeholder="Bed type"
                    isRequired
                  />
                </div>

                <div className="col-lg-6 d-flex flex-column gap-3">
                  <CustomInput
                    control={control}
                    name={`bed.${index}.size`}
                    label="Bed Size"
                    placeholder="Bed size"
                  />
                </div>
              </>
            ))}

            <div>
              <button
                type="button"
                onClick={() => {
                  append(bedDefaults, { shouldFocus: false });
                }}
                className="btn btn-primary">
                Add New Bed
              </button>
            </div>

            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="maxNumberOfAdultsOnBed"
                label="Maximum Number of Adults on Bed"
                placeholder="Maximum number of adults on bed"
                type="number"
                isNumberLeftAlign
                isRequired
              />
            </div>

            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="numberOfComplimentaryChild"
                label="Complimentary Child (up to 5 years)"
                placeholder="Number of complimentary children"
                type="number"
                isNumberLeftAlign
                isRequired
              />
            </div>

            <div className="col-lg-6 d-flex flex-column gap-3">
              <CustomInput
                control={control}
                name="maxTotalNumberOfPeopleInRoom"
                label="Maximum Total Number of People in this Room"
                placeholder="Maximum total number of people in this room"
                type="number"
                isNumberLeftAlign
              />
            </div>
          </div>
        </div>
      </div>

      {/* Amenities Section */}
      <div className="card">
        <div className="card-body">
          <div className="row gy-4">
            <div>
              <h4>Amenities</h4>
              <hr />
              <p className="text-muted">Please provide amenities Information</p>
            </div>

            <CustomTree
              control={control}
              name="amenities"
              options={data}
              hideLabel
              isShowAsGroupName
            />
          </div>
        </div>
      </div>

      <DevTool control={control} placement="bottom-left" />
    </form>
  );
};
