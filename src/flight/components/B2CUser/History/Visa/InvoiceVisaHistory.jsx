import { Tab, Tabs } from 'react-bootstrap';
import TicketHistoryTreeView from '../Flight/TicketHistoryTreeView';
import TicketDetails from '../Flight/TicketDetails';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';

const InvoiceVisaHistory = ({ bookingId = '', previewData = [] }) => {
  console.log('🚀 ~ InvoiceTicketHistory ~ previewData:', previewData);

  return (
    <>
      <div className="table-responsive">
        <h6>Visa Booking Info</h6>
        <table className="table table-borderless table-information">
          <tbody>
            <tr className="title">
              <th>Booking Id</th>
              <th>Inquiry Number</th>
              <th>Contact Name</th>
              <th>Phone Number</th>
              <th>Email</th>
              <th>Courier Address</th>
            </tr>

            <tr className="data">
              <td>{previewData?.id}</td>
              <td>{previewData?.inquiryNumber}</td>
              {/* <td>
              {previewData?.bookingDate
                ? prettyDateTime(previewData?.bookingDate)
                : 'N/A'}
            </td>{' '} */}
              <td>{previewData?.contactName}</td>
              <td>{previewData?.phoneNumber}</td>
              <td>{previewData?.email}</td>
              <td>{previewData?.courierAddress}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="table-responsive">
        {/* <h6>Tour Booking Info</h6> */}
        <table className="table table-borderless table-information">
          <tbody>
            <tr className="title">
              <th>Visa Service Name</th>
              <th>No Of Travelers</th>
              <th>Preferred Journey Date</th>
              <th>Supplier ID</th>
              <th>visaInquiryId</th>
              <th>Visa Type ID</th>
            </tr>

            <tr className="data">
              <td>{previewData?.visaServiceName}</td>
              <td>{previewData?.noOfTravellers}</td>
              {/* <td>
              {previewData?.bookingDate
                ? prettyDateTime(previewData?.bookingDate)
                : 'N/A'}
            </td>{' '} */}
              <td>{previewData?.preferredJourneyDate}</td>
              <td>{previewData?.supplierId}</td>
              <td>{previewData?.visaInquiryId}</td>
              <td>{previewData?.visaTypeId}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {previewData?.visaBookingTravellerInfo?.length > 0 &&
        previewData?.visaBookingTravellerInfo.map((travelerInfo, index) => {
          return (
            <div key={travelerInfo?.id} className="table-responsive">
              <h6>Traveler Info {index + 1}</h6>
              <table className="table table-borderless table-information">
                <tbody>
                  <tr className="title">
                    <th>ID</th>
                    <th>Inquiry Number</th>
                    <th>Traveler Name</th>
                    <th>Nationality</th>
                    <th>Passport Number</th>
                    <th>Passport Expiry Date</th>
                  </tr>

                  <tr className="data">
                    <td>{travelerInfo?.id}</td>
                    <td>{travelerInfo?.inquiryNumber}</td>
                    {/* <td>
                {previewData?.bookingDate
                  ? prettyDateTime(previewData?.bookingDate)
                  : 'N/A'}
              </td>{' '} */}
                    <td>{travelerInfo?.travellerName}</td>
                    <td>{travelerInfo?.nationality}</td>
                    <td>{travelerInfo?.passportNumber}</td>
                    <td>{travelerInfo?.passportExpiryDate}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          );
        })}
    </>
  );
};

export default InvoiceVisaHistory;
