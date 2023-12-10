import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../flight/components/Common/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../../flight/components/Common/FormComponents/TextAreaInputController';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import flightAPI from '../../../../../flight/helpers/flightAPI';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const BookingInfo = ({ control }) => {
  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForGroupFareSuppliers'
  ]);

  const formInputs = [
    {
      name: 'requestDate',
      controller: DatePickerController,
      inputProps: {
        readOnly: true,
        dateOnly: true
      }
    },
    {
      name: 'journeyDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'supplierId',
      label: 'Supplier',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: supplierOptions
      }
    },
    {
      name: 'originCountryId',
      label: 'Origin Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'destinationCountryId',
      label: 'Destination Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'cabinClassId',
      label: 'Class',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'numberOfTravelers',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  const formInputsSingle = [
    {
      name: 'serviceDescription',
      controller: TextAreaInputController,
      required: true,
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








