import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import BookingDetailsForm from "./BookingTicketSections/BookingDetailsForm";
import FlightDetailsForm from "./BookingTicketSections/FlightDetailsForm";
import PassengerDetailsForm from "./BookingTicketSections/PassengerDetailsForm";

const BookingTicketForm = ({
  onFormSubmit,
  ticketInfo,
  formSubmissionLoading,
}) => {
  const navigate = useNavigate();
  const actionType = "";

  const { control, handleSubmit } = useForm({
    mode: "all",
    defaultValues: ticketInfo,
  });

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold">Booking Details</p>
        </div>
        <BookingDetailsForm ticketInfo={ticketInfo} control={control} />
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold">Passenger Details</p>
        </div>
        <PassengerDetailsForm
          passengerDetails={ticketInfo?.passengerDetails}
          control={control}
        />
        <div className="custom-horizontal-line"></div>
      </div>

      <div className="ticket-invoice-container">
        <div>
          <p className="text-accent fw-bold">Flight Details</p>
        </div>
        <FlightDetailsForm
          flightDetails={ticketInfo?.flightDetails}
          control={control}
        />
      </div>

      <div className="d-flex gap-2 justify-content-center mt-4">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={formSubmissionLoading}
        >
          {formSubmissionLoading
            ? "Saving.."
            : actionType === "REISSUED"
            ? "Mark Re-Issued"
            : "Mark Issued"}
        </button>
        <button
          type="button"
          className="btn btn-info"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>
    </form>
  );
};

export default BookingTicketForm;
