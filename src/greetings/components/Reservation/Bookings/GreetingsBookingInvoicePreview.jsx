import React from 'react';
import FirstTripLogo from '../../../../images/ticket/FirstTrip_Ticket_Logo.png';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import SectionHeader from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';
import ContactUser from '../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import NoticeForTravellers from './../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForTravellers';
import OrderDetailsForMeetNGreet from './../../../../flight/components/BookingAndTicket/Shared/InvoiceTemplates/Common/OrderDetailsForMeetNGreet';

const GreetingsBookingInvoicePreview = ({ invoiceData = {} }) => {  
  const {
    customerName,
    userId,
    email,
    phone,
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    bookingCode,
    bookingDate,
    destinationCityName,
    airportCode,
    flightNumber,
    flightDate,
    numberOfTravelers
  } = invoiceData ?? {};

  const customerList = {
    name: customerName,
    userId,
    email,
    contactNumber: phone
  };

  const orderDetailsData = {
    totalSellingPrice,
    totalDiscount,
    netInvoiceAmount,
    totalPaidAmount,
    totalDueAmount,
    paymentMethod,
    destinationCityName,
    airportCode,
    flightNumber,
    flightDate,
    numberOfTravelers
  }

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
                <td className="ps-3">{bookingCode  || 'N/A'}</td>
              </tr>
              <tr>
                <td className="fw-bold">Date</td>
                <td className="ps-3">
                  {prettyDateTime(bookingDate, true)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
              www.firsttrip.com
            </a>
            <h3 className="fw-bold text-accent">Meet and Greet</h3>
          </div>
      </div>

      {/* customer-details */}
      <div className="break-avoid">
        <SectionHeader headerText="Customer Details" />
        <ContactUser contactUser={customerList} />
      </div>

      {/* order-details */}
      <div className="break-avoid">
        <SectionHeader headerText='Order Details' />
        <OrderDetailsForMeetNGreet isPaid={true} orderDetailsData={orderDetailsData}/>
      </div>

      {/* Notice For Travellers */}
        <NoticeForTravellers />
    </div>
  );
};

export default GreetingsBookingInvoicePreview;
