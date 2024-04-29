import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import {
  validateDate,
  validateEmail
} from '../../../../utilities/validationUtils';
import useGroupFareUpdate from '../../../hooks/useGroupFareUpdate';
import BookingCustomerInfo from './Booking/BookingCustomerInfo';
import BookingInfo from './Booking/BookingInfo';
import CabinClassInformation from './Booking/CabinClassInformation';
import PaymentDetails from './Booking/PaymentDetails';
import TravellersInformation from './Booking/TravellersInformation';

const BOOKING_CANCELED_STATUS = 3;

const BookingInfoUpdateForm = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  bookingInfoRefetch = () => {}
}) => {
  const bookingInfoUpdateSchema = yup
    .object({
      customerName: yup.string().required('The field cannot be left blank.'),
      phone: yup.string().required('The field cannot be left blank.'),
      email: validateEmail().required('The field cannot be left blank.'),
      tripType: yup
        .number('Trip type is required')
        .transform((p, o) => (o === '' ? null : p))
        .required('Trip Type is required'),
      journeyDate: validateDate().required('The field cannot be left blank.'),
      returnDate: validateDate().when('tripType', (value, schema) => {
        return value[0] !== 1
          ? schema
              .required('Return date is required')
              .min(yup.ref('journeyDate'), 'Must be greater than journey date')
          : schema.notRequired();
      }),
      originAirportCode: yup
        .string()
        .required('The field cannot be left blank.')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.destinationAirportCode !== value;
          }
        ),
      destinationAirportCode: yup
        .string()
        .required('The field cannot be left blank.')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.originAirportCode !== value;
          }
        ),
      supplierId: yup
        .number('The field cannot be left blank.')
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.'),
      numberOfTravelers: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .min(1, 'Cannot be less than 1.')
        .test({
          name: 'Travelers-equal-to-tickets',
          message: 'Travelers must be equal to total tickets',
          test: (value, schema) => {
            const totalPassengers = value || 0;
            const totalNumberOfTickets =
              schema?.parent?.bookingClassDetails?.reduce(
                (total, booking) => total + booking?.numberOfTickets || 0,
                0
              );

            return totalNumberOfTickets === totalPassengers;
          }
        }),
      serviceDescription: yup
        .string()
        .max(2000, 'Service description cannot be more than 2000 characters')
        .notRequired(),
      termsAndConditions: yup
        .string()
        .max(300, 'Terms and constions can not be more than 300 characters')
        .notRequired(),
      remarks: yup
        .string()
        .max(300, 'Terms and constions can not be more than 300 characters')
        .notRequired(),
      totalSupplierCost: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'minValue',
          'Cannot be less than total supplier cost',
          function (value) {
            const totalSupplierCost = this.resolve(
              yup.ref('totalSupplierCost')
            );
            return parseFloat(value) >= parseFloat(totalSupplierCost);
          }
        )
        .test(
          'maxValue',
          'Total Selling Price cannot be more than 16 digits',
          (value) => BigInt(value) <= 9999999999999999n
        ),
      totalSellingPrice: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'minValue',
          'Cannot be less than total supplier cost',
          function (value) {
            const totalSupplierCost = this.resolve(
              yup.ref('totalSupplierCost')
            );
            return parseFloat(value) >= parseFloat(totalSupplierCost);
          }
        )
        .test(
          'maxValue',
          'Total Selling Price cannot be more than 16 digits',
          (value) => BigInt(value) <= 9999999999999999n
        ),
      totalDiscount: yup
        .string()
        .required('The field cannot be left blank.')
        .matches(/^\d+$/, 'The total selling price must contain only digits')
        .test(
          'len',
          'Total Selling Price cannot be more than 16 digits',
          (value) => value.length <= 16
        )
        .test(
          'minValue',
          'Cannot be less than total supplier cost',
          function (value) {
            const totalSupplierCost = this.resolve(
              yup.ref('totalSupplierCost')
            );
            return parseFloat(value) >= parseFloat(totalSupplierCost);
          }
        )
        .test(
          'maxValue',
          'Total Selling Price cannot be more than 16 digits',
          (value) => BigInt(value) <= 9999999999999999n
        )
        .test(
          'is-profitable',
          'Discount must be less than profit',
          function (value, { parent }) {
            const profit =
              parseFloat(parent?.totalSellingPrice || 0) -
              parseFloat(parent?.totalSupplierCost || 0);

            if (parseFloat(value) > profit) {
              throw this.createError({
                path: 'totalDiscount',
                message: `Discount must be less than or equal ${profit}`
              });
            }

            return true;
          }
        ),
      bookingPassengers: yup
        .array()
        .of(
          yup.object({
            passengerName: yup
              .string()
              .required('The field cannot be left blank.'),
            nationalityId: yup
              .string()
              .transform((p, o) => (o === '' ? null : p))
              .notRequired(),
            dateOfBirth: validateDate(),
            passportExpireDate: validateDate()
          })
        )
        .min(1, 'Atleast one traveller information is required'),
      bookingClassDetails: yup
        .array()
        .of(
          yup.object({
            cabinClassId: yup
              .number('The field cannot be left blank.')
              .typeError('The field cannot be left blank.')
              .required('The field cannot be left blank.'),
            numberOfTickets: yup
              .number('The field cannot be left blank.')
              .typeError('The field cannot be left blank.')
              .required('The field cannot be left blank.')
              .min(1, 'The number must be greater than 0.')
          })
        )
        .min(1, 'Atleast one cabin class information is required')
        .test({
          name: 'is-duplicate-cabin-class',
          message: 'No duplicate cabin class is allowed',
          test: (value = [], schema) => {
            const seen = new Set();
            for (let i = 0; i < value.length; i++) {
              const cabinClassId = value[i].cabinClassId || 0;
              if (seen.has(cabinClassId)) {
                return schema.createError({
                  path: `bookingClassDetails.${i}.cabinClassId`,
                  message: 'No duplicate cabin class is allowed'
                });
              }
              seen.add(cabinClassId);
            }
            return true;
          }
        })
    })
    .required();

  const { control, setValue, reset, watch, clearErrors } = useForm({
    mode: 'all',
    resolver: yupResolver(bookingInfoUpdateSchema)
  });

  useEffect(() => {
    if (`${watch('tripType')}` === '1') {
      setValue('returnDate', null);
      clearErrors('returnDate');
    }
  }, [watch('tripType')]);

  const setFormValues = ({ bookingPassengers = [], ...data }) => {
    clearErrors();
    window.scrollTo({
      behavior: 'smooth',
      top: 0
    });
    const bookingPassengersData = !bookingPassengers?.length
      ? [{ id: 0 }]
      : bookingPassengers;

    Object.entries(data).forEach(([key, value]) => {
      setValue(key, value);
    });

    setValue('bookingPassengers', bookingPassengersData);
  };

  useEffect(() => {
    if (bookingInfo?.id) {
      setFormValues(bookingInfo);
    } else {
      reset();
    }
  }, [bookingInfo?.id]);

  const { mutate: bookingInfoMutation, isLoading: bookingInfoMutationLoading } =
    useGroupFareUpdate({
      endpoint: '/api/Booking/UpdateGroupFareBookingData',
      onSuccess: () => bookingInfoRefetch()
    });

  const onFormSubmit = ({
    bookingPassengers = [],
    bookingClassDetails = [],
    ...payload
  }) => {
    payload['bookingPassengers'] = bookingPassengers.map((pax) => ({
      ...pax,
      bookingId: bookingInfo?.id
    }));

    payload['bookingClassDetails'] = bookingClassDetails.map((cabinClass) => ({
      ...cabinClass,
      bookingId: bookingInfo?.id
    }));

    bookingInfoMutation(payload);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Booking Info</h4>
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
              <CabinClassInformation control={control} />
              <hr />
              <PaymentDetails control={control} onFormSubmit={onFormSubmit} />
              <hr />
              <TravellersInformation
                control={control}
                onFormSubmit={onFormSubmit}
              />
              <hr />
              <div className={'form-group my-2 row '}>
                <div className={'col-lg-10 ps-1 ms-auto'}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      bookingInfoMutationLoading ||
                      bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                    }>
                    {bookingInfoMutationLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormValues(bookingInfo)}
                    disabled={
                      bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                    }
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
