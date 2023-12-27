import React from 'react';
import PhoneNumberInputController from '../../../../../common/components/FormComponents/PhoneNumberInputController';
import SimpleFormBuilder from '../../../../../common/components/FormComponents/SimpleFormBuilder';

const BookingCustomerInfo = ({ control }) => {
  const formInputs = [
    {
      name: 'customerName',
      required: true
    },
    {
      name: 'phone',
      label: 'Customer Phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      label: 'Customer Email',

      required: true,
      inputProps: {
        type: 'email'
      }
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
