import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const TicketStatus = ({ bookingInfo = {} }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Final Status</th>
            <th>Booking Status</th>
            <th>Ticket Status</th>
            <th>Customer Status</th>
            <th>Payment Status</th>
            <th>Reissue Status</th>
            <th>Refund Status</th>
          </tr>

          <tr className="data">
            <td>{convertToTitleCase(bookingInfo?.finalStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.bookingStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.ticketStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.customerStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.paymentStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.reissueStatus) || 'N/A'}</td>
            <td>{convertToTitleCase(bookingInfo?.refundStatus) || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default TicketStatus;
