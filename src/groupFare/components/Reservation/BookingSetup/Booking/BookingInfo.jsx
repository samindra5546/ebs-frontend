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
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'originCountryId',
      label: 'Origin Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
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
      name: 'serviceDescription'
    }
  ];

  return (
    <div className={'form-group row'}>
      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </div>
  );
};

export default BookingInfo;

