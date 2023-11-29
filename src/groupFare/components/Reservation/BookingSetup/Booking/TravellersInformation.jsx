import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useWatch } from 'react-hook-form';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../flight/components/Common/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';
import flightAPI from '../../../../../flight/helpers/flightAPI';

const TravellersInformation = ({ control }) => {
  const numberOfTravelers = useWatch({
    control,
    name: 'numberOfTravelers',
    exact: true
  });

  const totalTravellerField =
    !!numberOfTravelers && !isNaN(numberOfTravelers)
      ? parseInt(numberOfTravelers)
      : 1;

  const { data: { data: nationalityOptions = [] } = {} } = useQuery(
    ['/api/Country/DropdownForNationalities'],
    async () => {
      const { data } = await flightAPI('/api/Country/DropdownForNationalities');
      return data;
    }
  );

  const formInputs = [
    {
      name: 'passengerName'
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController
    },
    {
      name: 'nationalityId',
      label: 'Nationality',
      controller: ReactSelectInputController,
      inputProps: {
        options: nationalityOptions
      }
    },
    {
      name: 'passportNumber'
    },
    {
      name: 'passportExpireDate',
      controller: DatePickerController
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between mb-2">
        <h4>Travellers Information</h4>
      </div>
      {new Array(totalTravellerField > 10 ? 10 : totalTravellerField)
        .fill(null)
        ?.map((_, index) => {
          return (
            <div key={index} className="row">
              {index !== 0 && <hr className="mt-3" />}
              <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
                <h6 className="m-0">
                  <u>Traveller {index + 1}:</u>
                </h6>
              </div>

              {/* Form  */}
              {formInputs.map(
                ({
                  name = ' ',
                  label = '',
                  controller: InputController = TextInputController,
                  inputProps = {}
                }) => (
                  <div
                    className="col-xl-6
                 form-group mb-3 row"
                    key={name}>
                    <div className="col-lg-4">
                      <FormInputLabel
                        label={label || convertToTitleCase(name)}
                        inputName={`bookingPassengers[${index}].${name}`}
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputController
                        control={control}
                        name={`bookingPassengers[${index}].${name}`}
                        {...inputProps}
                      />
                    </div>
                  </div>
                )
              )}
            </div>
          );
        })}
    </div>
  );
};

export default TravellersInformation;

