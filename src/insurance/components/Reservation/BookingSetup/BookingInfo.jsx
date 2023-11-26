import React from 'react';
import DatePickerController from '../../../../flight/components/Common/FormComponents/DatePickerController';
import SelectInputController from '../../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../flight/components/Common/FormComponents/TextAreaInputController';

const BookingInfo = ({ control }) => {
  const formInputs = [
    {
      name: 'requestId'
    },
    {
      name: 'destinationCountry',
      controller: SelectInputController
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
      name: 'numberOfTravellers'
    },
    {
      name: 'supplierName'
    },
    {
      name: 'supplierDescription',
      controller: TextAreaInputController
    }
  ];

  return (
    <div className={'form-group row'}>
      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </div>
  );
};

export default BookingInfo;
