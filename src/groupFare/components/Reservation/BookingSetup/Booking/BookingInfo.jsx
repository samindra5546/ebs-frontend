import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import flightAPI from '../../../../../flight/helpers/flightAPI';

const BookingInfo = ({ control }) => {
  const { data: { data: countryOptions = [] } = {} } = useQuery(
    ['/api/Country/DropdownForCountries'],
    async () => {
      const { data } = await flightAPI('/api/Country/DropdownForCountries');
      return data;
    }
  );

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForGroupFareSuppliers'
  ]);

  const formInputs = [
    {
      name: 'requestCode',
      label: 'Request Id',
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'requestDate',
      controller: DatePickerController,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'destinationCountryId',
      label: 'Destination Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'journeyDate',
      controller: DatePickerController
    },
    {
      name: 'returnDate',
      controller: DatePickerController
    },
    {
      name: 'numberOfTravelers',
      inputProps: {
        type: 'number',
        max: 50
      }
    },
    {
      name: 'commonSupplierId',
      label: 'Supplier',
      controller: SelectInputController,
      inputProps: {
        options: supplierOptions
      }
    }
  ];

  return (
    <div className={'form-group row'}>
      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </div>
  );
};

export default BookingInfo;



