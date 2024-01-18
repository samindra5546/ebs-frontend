import { DevTool } from '@hookform/devtools';
import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import { GroupCheckbox } from './GroupCheckbox';
import {
  bedDefaults,
  roomSetupFormDefaultValues as defaultValues,
  roomSetupFormSchema as schema
} from './RoomSetupFormOptions';

// TODO - create the amenity section

const mockItemList = [
  {
    type: 'General Amenity',
    options: [
      {
        id: 1,
        label: 'Air Conditioning'
      },
      {
        id: 2,
        label: 'Balcony'
      }
    ]
  },
  {
    type: 'Regular Amenity',
    options: [
      {
        id: 3,
        label: 'Bath Tub'
      },
      {
        id: 4,
        label: 'Garden'
      }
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
                <div className="col-lg-6 d-flex flex-column gap-3">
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
            <CustomCheck
              control={control}
              name="test"
              type="switch"
              options={[
                { label: 'test 1', value: true },
                { label: 'test 2', value: false }
              ]}
              defaultValue={2}
              hideLabel
              isSwitchSingleItem
              // isSingleSelect
              // onChange={(props) => {
              //   // console.log('📢[GroupCheckbox.jsx:23]: props: ', props);
              //   // props?.handler(props?.value);
              // }}
            />

            {Array.isArray(mockItemList)
              ? mockItemList.map((item, idx) => (
                  <GroupCheckbox
                    key={idx}
                    control={control}
                    title={item.type}
                    optionList={item.options}
                  />
                ))
              : null}
          </div>
        </div>
      </div>

      <DevTool control={control} placement="bottom-left" />
    </form>
  );
};
