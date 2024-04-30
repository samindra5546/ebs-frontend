import React from 'react';
import FirstTripLogo from '../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import SectionHeader from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';
import ContactUser from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import FlightDetailsForGroupFare from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/FlightDetailsForGroupFare';
import NoticeForTravellers from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForTravellers';
import OrderDetailsForGroupFare from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/OrderDetailsForGroupFare';

const GroupFareBookingInvoicePreview = ({ invoiceData = {} }) => {
  const data = {
    bookingId: 30452,
    bookingCode: "GF250420240RLIK",
    bookingDate: "2024-04-25T12:16:56.85694Z",
    customerName: "Omar Faruque Shamim",
    userId: "FT-00020120",
    email: "omar.shamim@technonext.com",
    phone: "1740210517",
    tripTypeName: "RoundTrip",
    originCountryName: "Bangladesh",
    destinationCountryName: "United States",
    originAirportCode: "DAC",
    originAirportName: "Hazrat Shahjalal International Airport",
    destinationAirportCode: "JFK",
    destinationAirportName: "John F Kennedy Intl",
    originCityName: "Dhaka",
    destinationCityName: "New York",
    journeyDate: "2024-04-30T11:44:09Z",
    returnDate: "2024-05-10T11:48:24Z",
    serviceDescription: "3 Adult Passenger's",
    numberOfTravelers: 3,
    totalSellingPrice: 10000000000000000,
    totalDiscount: 1111111111111111,
    netInvoiceAmount: 8888888888888888,
    totalPaidAmount: 0,
    totalDueAmount: 8888888888888888,
    paymentMethod: "Cash",
    bookingClassDetails: [
      {
        bookingId: 30452,
        cabinClassId: 1,
        cabinClassName: "Economy",
        numberOfTickets: 3
      }
    ]
  };

  const { 
    customerName,
    userId, 
    email, 
    phone, 
    bookingCode, 
    originAirportCode, 
    originAirportName, 
    originCityName,
    destinationAirportCode, 
    destinationAirportName,
    destinationCityName,
    tripTypeName,
    journeyDate,
    returnDate,
    serviceDescription,
    bookingClassDetails,
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod
  } = data ?? {};

  const customerList = {
    name: customerName,
    userId,
    email,
    contactNumber: phone
  };

  console.log({customerList});

  const flightData = {
    bookingCode,
    originAirportCode,
    originAirportName,
    originCityName,
    destinationAirportCode,
    destinationAirportName,
    destinationCityName,
    tripTypeName,
    journeyDate,
    returnDate,
    serviceDescription,
    bookingClassDetails
  }

  console.log({flightData});

  const orderDetailsData = {
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
  }

  console.log({orderDetailsData});

  return (
    <div className="ticket-invoice-template-container w-100 py-3 px-5 pb-5">
      {/* page title section */}
      <div className="row">
        <div className="col-6 d-flex flex-column justify-content-between align-items-start">
          <div className="brand-logo-container">
            <img className="w-100" src={FirstTripLogo} alt="brand-logo" />
          </div>
          <table className="mt-3">
            <tbody>
              <tr>
                <td className="fw-bold">Booking ID</td>
                <td className="ps-3">{(invoiceData?.bookingId ?? 30452) || 'N/A'}</td>
              </tr>
              <tr>
                <td className="fw-bold">Date</td>
                <td className="ps-3">
                  {prettyDateTime(invoiceData?.bookingDate ?? '2024-04-25T12:16:56.85694Z', true)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
              www.firsttrip.com
            </a>
            <h3 className="fw-bold text-accent">Group Fare Request</h3>
          </div>
      </div>

      {/* customer-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Customer Details" />
        <ContactUser contactUser={customerList} />
      </div>

      {/* flight-details */}
      <div className="break-avoid">
        <SectionHeader headerText='Flight Details' />
        <FlightDetailsForGroupFare flightData={flightData} />
      </div>

      {/* order-details */}
      <div className="break-avoid">
        <SectionHeader headerText='Order Details' />
        <OrderDetailsForGroupFare isPaid={false} orderDetailsData={orderDetailsData}/>
      </div>

      {/* Notice For Travellers */}
        <NoticeForTravellers />
    </div>
  );
};

export default GroupFareBookingInvoicePreview;
