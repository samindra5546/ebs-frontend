import { DevTool } from '@hookform/devtools';
import React from 'react';
import { useForm } from 'react-hook-form';

export const PhotoSetup = () => {
  const { handleSubmit, control } = useForm({});

  const onSubmit = handleSubmit((data) => {});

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
              {/* <CustomCheck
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
              /> */}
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

            <div className="col-lg-6 d-flex flex-column gap-3">
              {/* <CustomInput
                control={control}
                name="maxTotalNumberOfPeopleInRoom"
                label="Maximum Total Number of People in this Room"
                placeholder="Maximum total number of people in this room"
                type="number"
                isNumberLeftAlign
              /> */}
            </div>
          </div>
        </div>
      </div>

      <DevTool control={control} placement="bottom-left" />
    </form>
  );
};
