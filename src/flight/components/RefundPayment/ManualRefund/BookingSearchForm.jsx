import { useQuery } from '@tanstack/react-query';
import React from 'react';
import * as yup from 'yup';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';

const BookingSearchForm = ({ setSearchQueryText, disableActions = false }) => {
  const schema = yup.object().shape({
    ServiceId: yup.string().required('This is required'),
    BookingOrRequestID: yup.string().required('This is required')
  });

  const { control, handleSubmit, reset } = useValidatedForm(schema);
  const { data: { data: serviceData = [] } = {} } = useQuery([
    '/api/PaymentReceive/GetDropdownForService'
  ]);

  const handleFormReset = () => {
    reset();
    setSearchQueryText('');
  };

  const handleFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setSearchQueryText(searchQuery);
  };

  return (
    <div className=" mt-2">
      <hr />
      <div className="form-validation">
        <form
          className="form-group row flex-wrap "
          onSubmit={handleSubmit(handleFormSubmit)}>
          {/* service  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-email">
                Service
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-8">
                <SelectInputController
                  control={control}
                  name="ServiceId"
                  options={serviceData}
                  placeholder="Select Service"
                />
              </div>
            </div>
          </div>

          {/* booking id  */}
          <div className="col-xl-5">
            <div className="form-group mb-3 row">
              <label className="col-lg-4 col-form-label" htmlFor="val-email">
                Booking/Request ID
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-8">
                <TextInputController
                  control={control}
                  name="BookingOrRequestID"
                  placeholder="Booking/Request Id"
                />
              </div>
            </div>
          </div>

          {/* action button  */}
          <div className="col-xl-2">
            <div className="form-group d-flex gap-2 mb-3 align-items-end">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={disableActions}>
                Search
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleFormReset}
                disabled={disableActions}>
                Reset
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingSearchForm;
