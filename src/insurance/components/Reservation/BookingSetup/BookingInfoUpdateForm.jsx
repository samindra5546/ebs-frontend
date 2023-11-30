import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import useInsuranceUpdate from '../../../hooks/useInsuranceUpdate';
import BookingCustomerInfo from './Booking/BookingCustomerInfo';
import BookingInfo from './Booking/BookingInfo';
import PaymentDetails from './Booking/PaymentDetails';
import TravellersInformation from './Booking/TravellersInformation';

const BookingInfoUpdateForm = () => {
  const { bookingId } = useParams();
  const { control, setValue, reset } = useForm({
    mode: 'all',
    defaultValues: {
      bookingPassengers: [{}]
    }
  });

  const setFormValues = ({ bookingPassengers = [], ...data }) => {
    reset();

    Object.entries(data).forEach(([key, value]) => {
      setValue(key, value);
    });

    if (!bookingPassengers?.length) {
      setValue('bookingPassengers', [{}]);
    } else {
      setValue('bookingPassengers', bookingPassengers);
    }
  };

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingId}`], {
    onSuccess: ({ data }) => setFormValues(data),
    cacheTime: 0
  });

  const { mutate: bookingInfoMutation, isLoading: bookingInfoMutationLoading } =
    useInsuranceUpdate({
      endpoint: '/api/Booking/UpdateBookingData',
      onSuccess: () => bookingInfoRefetch()
    });

  const onFormSubmit = ({ bookingPassengers = [], ...payload }) => {
    payload['numberOfTravelers'] = bookingPassengers?.length;
    payload['bookingPassengers'] = bookingPassengers.map((pax) => ({
      ...pax,
      bookingId: bookingInfo?.id
    }));

    bookingInfoMutation(payload);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Insurance Booking Info</h4>
      </div>
      <div className="card-body">
        {bookingInfoLoading ? (
          <CustomLoading />
        ) : (
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={control?.handleSubmit(onFormSubmit)}>
              <BookingInfo control={control} onFormSubmit={onFormSubmit} />
              <hr />
              <BookingCustomerInfo
                control={control}
                onFormSubmit={onFormSubmit}
              />
              <hr />
              <PaymentDetails control={control} onFormSubmit={onFormSubmit} />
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
                    {bookingInfoMutationLoading ? 'Loading...' : 'Save Changes'}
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
  );
};

export default BookingInfoUpdateForm;
