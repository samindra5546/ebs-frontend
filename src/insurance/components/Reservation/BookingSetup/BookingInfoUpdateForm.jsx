import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import useInsuranceUpdate from '../../../hooks/useInsuranceUpdate';
import BookingCustomerInfo from './Booking/BookingCustomerInfo';
import BookingInfo from './Booking/BookingInfo';
import PaymentDetails from './Booking/PaymentDetails';
import TravellersInformation from './Booking/TravellersInformation';

const BookingInfoUpdateForm = () => {
  const { bookingId } = useParams();

  const bookingInfoUpdateSchema = yup
    .object({
      numberOfTravelers: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .min(1, 'Cannot be less than 1.'),
      bookingPassengers: yup
        .array()
        .of(
          yup.object({
            passengerName: yup
              .string()
              .required('The field cannot be left blank.'),
            nationalityId: yup
              .number()
              .typeError('The field cannot be left blank.')
              .required('The field cannot be left blank.')
          })
        )
        .test(
          'mustMatchNumberOfTravelers',
          'Traveller list is not same as Number of Travellers',
          (value, schema) => value?.length === schema?.parent?.numberOfTravelers
        )
    })
    .required();

  const { control, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(bookingInfoUpdateSchema),
    defaultValues: {
      requestCode: '',
      requestDate: null,
      destinationCountryId: '',
      journeyDate: null,
      returnDate: null,
      commonSupplierId: '',
      customerName: '',
      phoneCountryCode: '880',
      phone: '',
      email: '',
      totalSupplierCost: '',
      totalSellingPrice: '',
      totalDiscount: '',
      numberOfTravelers: 1,
      bookingPassengers: [
        {
          id: 0,
          passengerName: '',
          dateOfBirth: null,
          nationalityId: '',
          passportNumber: '',
          passportExpireDate: null
        }
      ]
    }
  });

  const setFormValues = ({ bookingPassengers = [], ...data }) => {
    data['bookingPassengers'] = !bookingPassengers?.length
      ? [{ id: 0 }]
      : bookingPassengers;

    reset(data);
  };

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingId}`], {
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    onSuccess: ({ data }) => setFormValues(data)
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
              <BookingCustomerInfo
                control={control}
                onFormSubmit={onFormSubmit}
              />
              <hr />
              <BookingInfo control={control} onFormSubmit={onFormSubmit} />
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
