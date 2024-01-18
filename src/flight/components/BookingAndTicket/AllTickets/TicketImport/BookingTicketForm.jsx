import React from 'react';
import BookingDetailsForm from './BookingTicketSections/BookingDetailsForm';
import FlightDetailsForm from './BookingTicketSections/FlightDetailsForm';
import PassengerDetailsForm from './BookingTicketSections/PassengerDetailsForm';

const BookingTicketForm = ({
  control = {},
  ticketInfo,
  formSubmissionLoading,
  isReissue
}) => {
  return (
    <>
      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold fs-4">Booking Details</p>
        </div>
        <BookingDetailsForm
          ticketInfo={ticketInfo}
          control={control}
          isReissue={isReissue}
        />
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
    </>
  );
};

export default BookingTicketForm;
