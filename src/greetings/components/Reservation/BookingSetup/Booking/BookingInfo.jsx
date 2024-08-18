import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../../../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../../common/components/FormComponents/TextAreaInputController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const BookingInfo = ({
  control,
  setValue,
  airportCode,
  currentAssigneeId,
  currentAirportCode
} = {}) => {
  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/GetDropdownForMappedAirports'
  ]);

  const { data: { data: assigneesOptions = [] } = {} } = useQuery(
    [
      `/api/AirportAssigneeMapping/GetAirportAssigneeByAirportCode?code=${airportCode}&shouldIncludeId=${currentAssigneeId || ''}`
    ],
    {
      enabled: !!airportCode,
      onSuccess: () => {
        if (currentAirportCode !== airportCode) {
          setValue('assigneeId', null);
        } else {
          setValue('assigneeId', currentAssigneeId);
        }
      }
    }
  );

  const formInputs = [
    {
      name: 'flightNumber',
      required: true
    },
    {
      name: 'flightDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'numberOfTravelers',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'airportCode',
      label: 'Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'assigneeId',
      label: 'Assignee',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: assigneesOptions
      }
    }
  ];

  const formInputsSingle = [
    {
      name: 'serviceDescription',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'termsAndConditions',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'remarks'
    }
  ];

  return (
    <div className={'form-group row'}>
      <h4>Booking Info</h4>

      <SimpleFormBuilder control={control} formInputs={formInputs} />

      <div className={`form-group row `}>
        {formInputsSingle?.map(
          ({
            name = '',
            label = '',
            required = false,
            controller: InputController = TextInputController,
            inputProps = {}
          }) => (
            <div className={`col-xl-12 form-group mb-3 row`} key={name}>
              <div className="col-lg-2">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-lg-9">
                <InputController
                  control={control}
                  name={name}
                  {...inputProps}
                />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default BookingInfo;
