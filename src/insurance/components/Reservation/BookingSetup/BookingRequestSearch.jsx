import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../../flight/components/Common/FormComponents/DatePickerController';
import TextInputController from '../../../../flight/components/Common/FormComponents/TextInputController';

const BookingRequestSearch = ({
  bookingCodeQuery = '',
  bookingDate = '',
  handleBookingCodeChange = () => {}
}) => {
  const { control, handleSubmit, setValue } = useForm();

  useEffect(() => {
    if (bookingCodeQuery) {
      setValue('requestCode', bookingCodeQuery);
    }
  }, [bookingCodeQuery]);

  useEffect(() => {
    setValue('requestDate', bookingDate);
  }, [bookingDate]);

  const onFormSubmit = (data) => {
    if (data?.requestCode) {
      handleBookingCodeChange(data?.requestCode);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Insurance Booking Request Info</h4>
      </div>
      <div className="card-body">
        <form className="row form-group" onSubmit={handleSubmit(onFormSubmit)}>
          <div className="col-xl-12 form-group mb-3 row">
            <label className="col-lg-2 col-form-label" htmlFor="val-requestId">
              Request ID
            </label>
            <div className="col-lg-4">
              <TextInputController control={control} name="requestCode" />
            </div>
            <div className={'col-lg-2'}>
              <button type="submit" className="btn btn-primary w-100">
                Search
              </button>
            </div>
          </div>

          <div className="col-xl-12 form-group mb-3 row">
            <label className="col-lg-2 col-form-label">Request Date</label>
            <div className="col-lg-4">
              <DatePickerController
                control={control}
                name="requestDate"
                readOnly
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingRequestSearch;
