import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import FormInputLabel from '../../../../common/components/FormComponents/FormInputLabel';

const InquiryRequestSearch = ({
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
        <h4 className="card-title">Search Inquiry Info</h4>
      </div>
      <div className="card-body">
        <form
          className="row col-xl-8  form-group"
          onSubmit={handleSubmit(onFormSubmit)}>
          <div className="form-group mb-3 row">
            <div className="col-lg-4">
              <FormInputLabel
                required
                inputName="requestCode"
                label="Request ID"
              />
            </div>
            <div className="col-lg-6">
              <TextInputController
                placeholder={'Enter Request ID'}
                control={control}
                name="requestCode"
              />
            </div>
            <div className={'col-lg-2'}>
              <button type="submit" className="btn btn-primary w-100">
                Search
              </button>
            </div>
          </div>

          <div className="form-group mb-3 row">
            <div className="col-lg-4">
              <FormInputLabel
                required
                inputName="requestDate"
                label="Request Date"
              />
            </div>
            <div className="col-lg-6">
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

export default InquiryRequestSearch;

