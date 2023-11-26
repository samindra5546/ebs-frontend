import React from 'react';
import SimpleFormBuilder from '../../../../flight/components/Common/FormComponents/SimpleFormBuilder';

const BookingCustomerInfo = ({ control }) => {
  const formInputs = [
    {
      name: 'customerName'
    },
    {
      name: 'phoneNumber'
    },
    {
      name: 'customerEmailAddress',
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
