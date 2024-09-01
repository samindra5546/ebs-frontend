import Barcode from 'react-barcode';
import FirstTripLogoRed from '../../../../../images/logo/firsttrip-red-logo.svg';
import { invoiceDateFormatter } from '../../../../../utilities/dateFormatter';
import ContactUser from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/ContactUser';
import FlightItinenary from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/FlightItinenary';
import NoticeForTravellers from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/NoticeForTravellers';
import OrderForTicketIssue from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/OrderForTicketIssue';
import SectionHeader from '../../../BookingAndTicket/Shared/InvoiceTemplates/Common/SectionHeader';

const CustomInvoice = ({ ticketData = {} }) => {
  console.log('td: ', ticketData);
  
  return (
    <>
      <div className="ticket-invoice-template-container">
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

              <div className="d-flex justify-content-end align-items-center gap-2">
                <h6 className="fw-normal mb-1">PNR</h6>
                <h3 className="text-black">{ticketData?.pnr ?? 'N/A'}</h3>
              </div>
            </div>
            <h3 className="font-w600 text-accent">Flights</h3>
          </div>
        </div>

        {/* B2C User contact */}
        {!!ticketData?.contact?.email && (
          <div className="break-avoid">
            <SectionHeader headerText="Contact" />
            <ContactUser contactUser={ticketData?.contact} />
          </div>
        )}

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

        {/* Order Details */}
        <div className="break-avoid">
          <SectionHeader headerText="Order Details" />
          <OrderForTicketIssue
            orderDetailsInfo={ticketData?.baseOrderDetails}
            isPaid={ticketData?.isPaid}
            paymentMode={ticketData?.paymentMode}
          />
        </div>
        {/* Notice For Travellers */}
        <NoticeForTravellers />
      </div>

      {/* <div className="py-3 ticket-invoice-container px-3">
        <HeaderInfo reportName="Invoice" invoiceData={ticketData} />

        <div className="ticket-dash-line"></div>

        <InvoiceTitleHeader buttonName="Customer Info" />

        <CustomerInfo invoiceData={ticketData} />

        <div className="ticket-dash-line"></div>

        <InvoiceTitleHeader buttonName="Cost Components" />

        <div className="mt-3 ticket-card-container">
          <div className="row custom-ticket-table">
            <div className="col-4 border-right-dashed top-semicircle-border bottom-semicircle-border">
              <Table borderless>
                <thead>
                  <tr>
                    <th>
                      <b>Item:</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <p className="mb-0">Others Charge</p>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
            <div className="col-8">
              <Table borderless>
                <thead>
                  <tr>
                    <th>
                      <b>Item Description</b>
                    </th>
                    <th className="text-end">
                      <b>Total (৳)</b>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{ticketData?.remarks}</td>
                    <td className="text-end">
                      <p className="mb-0">
                        {ticketData?.otherCharge?.toLocaleString('en-IN') ?? 0}
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td></td>
                    <td className="table-cell-header">
                      <div className="d-flex justify-content-between">
                        <p className="m-0">
                          <b>Grand Total</b>
                        </p>
                        <p className="m-0">
                          <strong>
                            {ticketData?.ammount?.toLocaleString('en-IN') ?? 0}
                          </strong>
                        </p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
          </div>
        </div>
      </div> */}
    </>
  );
};

export default CustomInvoice;
