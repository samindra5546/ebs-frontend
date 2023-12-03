import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../../flight/components/Common/FormComponents/SimpleFormBuilder';

const BookingInfo = ({ control }) => {
  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForInsuranceSuppliers'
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
      name: 'commonSupplierId',
      label: 'Supplier',
      controller: SelectInputController,
      inputProps: {
        options: supplierOptions
      }
    },
    {
      name: 'numberOfTravelers',
      inputProps: {
        type: 'number'
      }
    }
  ];

  return (
    <div className={'form-group row'}>
      <h4>Booking Info</h4>

      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </div>
  );
};

export default BookingInfo;
