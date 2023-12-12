import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import FormInputLabel from '../../../../flight/components/Common/FormComponents/FormInputLabel';
import TextInputController from '../../../../flight/components/Common/FormComponents/TextInputController';
import { prettyDateTime } from '../../../../utilities/dateFormatter';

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
              <p readOnly className="form-control m-0 pt-0">
                {prettyDateTime(bookingDate, true)}
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingRequestSearch;
