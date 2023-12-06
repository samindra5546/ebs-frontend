import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../flight/components/Common/FormComponents/FormInputLabel';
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
    handleBookingCodeChange(data?.requestCode);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Booking Request Info</h4>
      </div>
      <div className="card-body">
        <form className="row form-group" onSubmit={handleSubmit(onFormSubmit)}>
          <div className="col-xl-12 form-group mb-3 row">
            <div className="col-lg-2">
              <FormInputLabel
                required
                inputName="requestCode"
                label="Request ID"
              />
            </div>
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
            <div className="col-lg-2">
              <FormInputLabel
                required
                inputName="requestDate"
                label="Request Date"
              />
            </div>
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
