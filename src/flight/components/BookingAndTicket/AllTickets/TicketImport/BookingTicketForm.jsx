import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { validateEmail } from '../../../../../utilities/validationUtils';
import BookingDetailsForm from './BookingTicketSections/BookingDetailsForm';
import FlightDetailsForm from './BookingTicketSections/FlightDetailsForm';
import PassengerDetailsForm from './BookingTicketSections/PassengerDetailsForm';

const BookingTicketForm = ({
  onFormSubmit,
  ticketInfo,
  formSubmissionLoading,
  isReissue
}) => {
  const isAdultAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'ADT'
  );
  const isChildAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'CHD' || pax?.passengerType === 'CNN'
  );
  const isInfantAvailable = ticketInfo?.passengerDetails?.some(
    (pax) => pax?.passengerType === 'INF'
  );

  const ticketImportSchema = yup.object().shape({
    bookingCode: yup.string().required('Booking Code is required'),
    ticketStatus: yup.string().required('Ticket Status is required'),
    ticketIssueDate: yup.string().required('Ticket Issue Date is required'),
    supplierPNR: yup.string().required('Supplier PNR is required'),
    airlinePNR: yup.string().required('Airline PNR is required'),
    tripTypeId: yup.number().required('Trip Type is required'),
    passengerDetails: yup
      .array()
      .of(
        yup.object().shape({
          passengerName: yup.string().required('Passenger Name is required'),
          passengerType: yup.string().required('Passenger Type is required'),
          email: validateEmail().required('Email is required'),
          phoneNumber: yup.string().required('Phone number is required'),
          countryCode: yup.string().required('Country code is required'),
          eTicketNumber: yup.string().required('E-Ticket Number is required'),
          importBasePurchasePrice: yup
            .number()
            .required('Base Purchase Price is required'),
          importTaxPurchasePrice: yup
            .number()
            .required('Tax Purchase Price is required')
        })
      )
      .required('Passenger Details are required'),
    flightDetails: yup
      .array()
      .of(
        yup.object().shape({
          originAirportId: yup.number().required('Origin Airport is required'),
          destinationAirportId: yup
            .number()
            .required('Destination Airport is required'),
          depatureDate: yup.string().required('Departure Date is required'),
          arivalDate: yup.string().required('Arrival Date is required'),
          airlineId: yup.number().required('Airline is required'),
          flightNumber: yup.string().required('Flight Number is required'),
          cabinClassId: yup.number().required('Cabin Class is required'),
          bookingClass: yup.string().required('Booking Class is required'),
          airlineModel: yup.string().required('Airline Model is required'),
          travelTime: yup.string().required('Travel Time is required'),
          techStops: yup
            .number('Tech Stops must be a number')
            .typeError('Tech Stops must be a number')
            .required('Tech Stops must be a number'),
          isReturning: yup
            .boolean()
            .required('Returning Flight information is required'),
          adultBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isAdultAvailable ? !!value : true;
            }),
          adultBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isAdultAvailable ? value !== null : true;
            }),
          childBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isChildAvailable ? !!value : true;
            }),
          childBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isChildAvailable ? value !== null : true;
            }),
          infantBaggageUnit: yup
            .string()
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isInfantAvailable ? !!value : true;
            }),
          infantBaggageAmount: yup
            .number()
            .transform((p, o) => (o === '' ? null : p))
            .notRequired()
            .test('isRequired', 'Required field', (value) => {
              return isInfantAvailable ? value !== null : true;
            })
        })
      )
      .required('Flight Details are required')
  });

  const { control, handleSubmit } = useForm({
    mode: 'all',
    resolver: yupResolver(ticketImportSchema),
    defaultValues: ticketInfo
  });

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold fs-4">Booking Details</p>
        </div>
        <BookingDetailsForm ticketInfo={ticketInfo} control={control} />
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold fs-4">Passenger Details</p>
        </div>
        <PassengerDetailsForm
          passengerDetails={ticketInfo?.passengerDetails}
          control={control}
        />
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <FlightDetailsForm
          flightDetails={ticketInfo?.flightDetails}
          control={control}
        />
      </div>

      <div className="d-flex gap-2 justify-content-center mt-4">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={formSubmissionLoading}>
          {formSubmissionLoading
            ? 'Saving..'
            : isReissue
              ? 'Mark Re-Issued'
              : 'Mark Issued'}
        </button>
      </div>
    </form>
  );
};

export default BookingTicketForm;
