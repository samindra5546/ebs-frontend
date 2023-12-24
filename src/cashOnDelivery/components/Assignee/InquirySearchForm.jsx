import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import FormInputLabel from '../../../flight/components/Common/FormComponents/FormInputLabel';
import TextInputController from '../../../flight/components/Common/FormComponents/TextInputController';

const InquirySearchForm = ({
  bookingCodeQuery = '',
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
    <form className="row form-group" onSubmit={handleSubmit(onFormSubmit)}>
      <div className="form-group mb-3 row">
        <div className="col-lg-2 me-4">
          <FormInputLabel required inputName="requestCode" label="Request ID" />
        </div>
        <div className="col-lg-3 ms-5">
          <TextInputController control={control} name="requestCode" />
        </div>
        <div className={'col-lg-1'}>
          <button type="submit" className="btn btn-primary w-100 p-0">
            Search
          </button>
        </div>
      </div>
    </form>
  );
};

export default InquirySearchForm;
