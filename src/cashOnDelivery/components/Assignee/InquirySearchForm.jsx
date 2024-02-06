import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../common/components/FormComponents/TextInputController';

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
    <form
      className="row form-group col-xl-8"
      onSubmit={handleSubmit(onFormSubmit)}>
      <div className="form-group mb-3 row">
        <div className="col-xl-4 ">
          <FormInputLabel required inputName="requestCode" label="Request ID" />
        </div>
        <div className="col-xl-4 mb-2">
          <TextInputController control={control} name="requestCode" />
        </div>
        <div className={'col-xl-2'}>
          <button type="submit" className="btn btn-primary w-100 p-0">
            Search
          </button>
        </div>
      </div>
    </form>
  );
};

export default InquirySearchForm;
