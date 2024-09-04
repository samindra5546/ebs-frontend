import React, { forwardRef, useMemo } from 'react';
import Barcode from 'react-barcode';
import FirstTripLogoRed from '../../../../../images/logo/firsttrip-red-logo.svg';
import { invoiceDateFormatter } from '../../../../../utilities/dateFormatter';
import BaggageAllowence from './Common/BaggageAllowence';
import ContactUser from './Common/ContactUser';
import FlightItinenary from './Common/FlightItinenary';
import NoticeForTravellers from './Common/NoticeForTravellers';
import OrderForTicketRefund from './Common/OrderForTicketRefund';
import PassengerInfo from './Common/PassengerInfo';
import SectionHeader from './Common/SectionHeader';

const TicketRefundInvoiceTemplate = ({ ticketData = {} }, ref) => {
  return useMemo(
    () => (
      <div className="ticket-invoice-template-container" ref={ref}>
        <div className="row">
          <div className="col-6 d-flex flex-column align-items-start">
            <div className="brand-logo-container">
              <img className="w-100" src={FirstTripLogoRed} alt="brand-logo" />
            </div>
            <table className="mt-3">
              <tbody>
                <tr>
                  <td className="font-w600">Booking ID</td>
                  <td className="ps-3">{ticketData?.bookingId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="font-w600">Document ID</td>
                  <td className="ps-3">{ticketData?.documentId || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="font-w600">Date</td>
                  <td className="ps-3">
                    {invoiceDateFormatter(ticketData?.bookingDate)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="col-6 d-flex flex-column justify-content-between align-items-end">
            <a href="http://www.firsttrip.com" target="_blank" rel="noreferrer">
              www.firsttrip.com
            </a>
            <div className="airline-pnr-container d-flex-col align-items-end">
              <Barcode
                textAlign="right"
                value={ticketData?.pnr ?? 'N/A'}
                height={40}
                width={1.5}
                fontOptions="bold"
                fontSize={26}
                marginRight={-1}
                displayValue={false}
              />

              <div className="d-flex justify-content-end align-items-center gap-3">
                <h6 className="fw-normal mb-1">PNR</h6>
                <h3 className="text-black">{ticketData?.pnr ?? 'N/A'}</h3>
              </div>
            </div>
            <h3 className="font-w600 text-accent">Flights</h3>
          </div>
        </div>

        {/* Passenger Info */}
        {!!ticketData?.passengerInfos?.length && (
          <div className="break-avoid">
            <SectionHeader headerText="Passenger Info" />
            <PassengerInfo passengerList={ticketData?.passengerInfos} />
          </div>
        )}

        {/* B2C User contact */}
        {!!ticketData?.contact?.email && (
          <div className="break-avoid">
            <SectionHeader headerText="Contact" />
            <ContactUser contactUser={ticketData?.contact} />
          </div>
        )}

        {/* Flight Itinenary */}
        <div className="break-avoid">
          <SectionHeader headerText="Itinenary" />
        </div>

        <div className="break-avoid">
          {ticketData?.itineraries?.map((item, idx) => {
            return (
              !!item?.itinerarySegmentName &&
              !!item?.itinerarySegments?.length && (
                <div
                  key={item?.itinerarySegmentName}
                  className={idx !== 0 ? 'mt-4' : ''}>
                  <FlightItinenary
                    segmentName={item?.itinerarySegmentName}
                    departureAirportCode={item?.departureAirportCode}
                    arrivalAirportCode={item?.arrivalAirportCode}
                    segmentDuration={item?.totalTravelTime}
                    flightList={item?.itinerarySegments}
                  />
                </div>
              )
            );
          })}
        </div>

        {/* Baggage Allowence */}
        {!!ticketData?.itineraries?.length && (
          <BaggageAllowence flightSegmentData={ticketData?.itineraries} />
        )}

        {/* Document Details */}
        {/* {ticketData?.documentDetail && (
          <div className="break-avoid">
            <SectionHeader headerText="Document Details" />
            <DocumentDetails flightList={ticketData?.documentDetail} />
          </div>
        )} */}

        {/* Order Details */}
        <div className="break-avoid">
          <SectionHeader headerText="Order Details" />
          <OrderForTicketRefund
            bookingId={ticketData?.bookingId}
            orderDetails={ticketData?.orderDetails}
            isPaid={ticketData?.isPaid}
            paymentMode={ticketData?.paymentMode}
          />
        </div>

        {/* Notice For Travellers */}
        <NoticeForTravellers />
      </div>
    ),
    [ticketData]
  );
};

export default forwardRef(TicketRefundInvoiceTemplate);
