import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useFlightUpdate from '../../../flight/hooks/useFlightUpdate';
import BookingCustomerInfo from '../../components/Reservation/BookingSetup/BookingCustomerInfo';
import BookingInfo from '../../components/Reservation/BookingSetup/BookingInfo';
import PaymentDetails from '../../components/Reservation/BookingSetup/PaymentDetails';
import TravellersInformation from '../../components/Reservation/BookingSetup/TravellersInformation';

const InsuranceBookingSetup = () => {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId');
  const { control, setValue, reset } = useForm({
    mode: 'all'
  });

  const setFormValues = ({ bookingPassengers = [], ...data }) => {
    reset();

    Object.entries(data).forEach(([key, value]) => {
      setValue(key, value);
    });

    bookingPassengers?.map((pax, idx) => {
      Object.entries(pax).forEach(([key, value]) => {
        setValue(`bookingPassengers[${idx}].${key}`, value);
      });
    });
  };

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery(
    [
      `/api/InsuranceBooking/GetInsuranceBookingInfo?InsuranceBookingId=${requestId}`
    ],
    {
      onSuccess: ({ data }) => setFormValues(data),
      cacheTime: 0
    }
  );

  const { mutate: bookingInfoMutation, isLoading: bookingInfoMutationLoading } =
    useFlightUpdate({
      endpoint: '/api/InsuranceBooking/UpdateInsuranceBookingData',
      onSuccess: () => bookingInfoRefetch()
    });

  const onFormSubmit = ({ bookingPassengers = [], ...payload }) => {
    payload['insuranceBookingPassengers'] = bookingPassengers.map((pax) => ({
      ...pax,
      insuranceBookingId: bookingInfo?.id
    }));

    bookingInfoMutation(payload);
  };

  return (
    <div>
      <PageTitle
        activeMenu={'Travel Insurance Booking Setup'}
        motherMenu={'Inquiry & Bookings'}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-block">
              <h4 className="card-title">Travel Insurance Booking Setup</h4>
              {/* <BookingRequestSearchForm /> */}
            </div>
            <div className="card-body">
              {bookingInfoLoading ? (
                <CustomLoading />
              ) : (
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={control?.handleSubmit(onFormSubmit)}>
                    <BookingInfo
                      control={control}
                      onFormSubmit={onFormSubmit}
                    />
                    <hr />
                    <BookingCustomerInfo
                      control={control}
                      onFormSubmit={onFormSubmit}
                    />
                    <hr />
                    <PaymentDetails
                      control={control}
                      onFormSubmit={onFormSubmit}
                    />
                    <hr />
                    <TravellersInformation
                      control={control}
                      onFormSubmit={onFormSubmit}
                    />

                    <div className={'form-group my-2 row '}>
                      <div className={'col-lg-10 ps-1 ms-auto'}>
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={bookingInfoMutationLoading}>
                          {bookingInfoMutationLoading
                            ? 'Loading...'
                            : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormValues(bookingInfo)}
                          className="btn btn-danger ms-2">
                          Reset
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookingSetup;
