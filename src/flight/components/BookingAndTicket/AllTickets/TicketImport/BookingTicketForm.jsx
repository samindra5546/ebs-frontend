import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
// import * as yup from "yup";
import BookingDetailsForm from "./BookingTicketSections/BookingDetailsForm";
import FlightDetailsForm from "./BookingTicketSections/FlightDetailsForm";
import PassengerDetailsForm from "./BookingTicketSections/PassengerDetailsForm";

// const ticketImportSchema = yup.object({
//   bookingId: yup.number().required(),
//   bookingCode: yup.string().required(),
//   supplierPnr: yup
//     .string()
//     .required("Supplier PNR is required")
//     .matches(/^[a-zA-Z0-9\s]+$/, "Special characters are not allowed"),
//   airlinePnr: yup
//     .string()
//     .required("Airline PNR is required")
//     .matches(/^[a-zA-Z0-9\s]+$/, "Special characters are not allowed"),
//   tripType: yup
//     .string()
//     .required()
//     .oneOf(["One Way", "Round Trip", "Multi City"]),
//   ticketStatus: yup
//     .string()
//     .required()
//     .oneOf(["Confirmed", "Pending", "Cancelled"]),
//   passengerDetails: yup.array().of(
//     yup.object({
//       passengerType: yup.string().required().oneOf(["ADT", "CHD", "INF"]),
//       passengerName: yup.string().required(),
//       email: yup.string().email().required(),
//       phone: yup.string().required(),
//       eTicketNumber: yup.string().required(),
//       ticketIssueDate: yup.date().required(),
//       countryCode: yup.string().required().length(3),
//     }),
//   ),
//   flightDetails: yup.array().of(
//     yup.object({
//       airlineName: yup.string().required(),
//       airlineCode: yup.string().required().length(2),
//       originAirportCode: yup.object({
//         id: yup.number().required(),
//         name: yup.string().required(),
//       }),
//       originAirportName: yup.string().required(),
//       originCity: yup.string().required(),
//       originCountry: yup.string().required(),
//       destinationAirportCode: yup.object({
//         id: yup.number().required(),
//         name: yup.string().required(),
//       }),
//       destinationAirportName: yup.string().required(),
//       destinationCity: yup.string().required(),
//       destinationCountry: yup.string().required(),
//       depatureDate: yup.date().required(),
//       arivalDate: yup.date().required(),
//       travelTime: yup.string(),
//       flightNumber: yup.string().required(),
//       airlineModel: yup.string(),
//       cabinClassName: yup
//         .string()
//         .required()
//         .oneOf(["Economy", "Business", "First"]),
//       cabinClassId: yup.number().required(),
//       adultBaggageUnit: yup.string().required(),
//       adultBaggageAmount: yup.number().required(),
//       childBaggageUnit: yup.string().required(),
//       childBaggageAmount: yup.number().required(),
//       infantBaggageUnit: yup.string().required(),
//       infantBaggageAmount: yup.number().required(),
//       bookingClass: yup.string().required(),
//     }),
//   ),
//   tripTypeId: yup.number().required(),
// });

const BookingTicketForm = ({
  onFormSubmit,
  ticketInfo,
  formSubmissionLoading,
}) => {
  const navigate = useNavigate();
  const actionType = "";

  const { control, handleSubmit } = useForm({
    mode: "all",
    // resolver: yupResolver(ticketImportSchema),
    defaultValues: ticketInfo,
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
        <div>
          <p className="text-accent fw-bold fs-4">Flight Details</p>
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
