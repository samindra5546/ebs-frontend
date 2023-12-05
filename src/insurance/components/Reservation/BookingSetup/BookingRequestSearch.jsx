import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../../flight/components/Common/FormComponents/DatePickerController';

const BookingRequestSearch = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  setBookingIdQuery = () => {}
}) => {
  const { control, setValue, reset } = useForm();

  const setFormValues = (data) => {
    if (bookingInfo?.requestCode) {
      setValue('requestCode', data?.requestCode);
      setValue('requestDate', data?.requestDate);
    }
  };

  useEffect(() => {
    if (bookingInfo?.requestCode) {
      setFormValues(bookingInfo);
    }
  }, [bookingInfo]);

  const formInputs = [
    {
      name: 'requestCode',
      label: 'Booking Id',
      inputProps: {
        readOnly: !!bookingInfo?.requestCode,
        placeholder: 'Enter Booking Id'
      }
    },
    {
      name: 'requestDate',
      controller: DatePickerController,
      inputProps: {
        readOnly: true
      }
    }
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Insurance Booking Request Info</h4>
      </div>
      <div className="card-body">
        <div className="row form-group">
          <div className="col-xl-6 form-group mb-3 row">
            <label className="col-lg-4 col-form-label">Request ID</label>
            <div className="col-lg-6">
              <input
                type="text"
                className="form-control"
                readOnly
                value={bookingInfo?.requestCode}
                onChange={() => {}}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingRequestSearch;
