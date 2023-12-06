import React from 'react';
import PhoneNumberInputController from '../../../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import SimpleFormBuilder from '../../../../../flight/components/Common/FormComponents/SimpleFormBuilder';

const BookingCustomerInfo = ({ control }) => {
  const formInputs = [
    {
      name: 'customerName'
    },
    {
      name: 'phone',
      label: 'Customer Phone',
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      label: 'Customer Email',
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'address'
    }
  ];
  return (
    <div className="from-group row">
      <h4>Booking Customer Info</h4>

      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </div>
  );
};

export default BookingCustomerInfo;

