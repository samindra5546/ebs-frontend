import React from 'react';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

const PaymentReceivedSearch = ({
  data = [],
  control,
  handleSubmit,
  onSubmit,
  reset,
  dataLoading,
  setBookingId,
  setServiceId,
  setQuery
}) => {
  return (
    <div id="payment-received-search" className="mb-4">
      <form
        className="form-group row flex-wrap "
        onSubmit={handleSubmit(onSubmit)}>
        {/* service  */}
        <div className="col-xl-4">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="val-email">
              Service
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-8">
              <ReactSelectInputController
                control={control}
                name="ServiceId"
                options={data}
                placeholder="Select Service"
              />
            </div>
          </div>
        </div>

        {/* booking id  */}
        <div className="col-xl-5">
          <div className="form-group mb-3 row">
            <label className="col-lg-4 col-form-label" htmlFor="val-email">
              Booking ID
              <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-8">
              <TextInputController
                control={control}
                name="BookingOrRequestID"
                placeholder="Enter Booking ID"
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
              disabled={dataLoading}>
              {dataLoading ? 'Searching...' : 'Search'}
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                setServiceId('');
                setBookingId('');
                setQuery('');
                reset();
              }}>
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PaymentReceivedSearch;
