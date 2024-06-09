import { Tab, Tabs } from 'react-bootstrap';
import TicketHistoryTreeView from '../Flight/TicketHistoryTreeView';
import TicketDetails from '../Flight/TicketDetails';
import { prettyDateTime } from '../../../../../utilities/dateFormatter';

const InvoiceHajjUmrahHistory = ({ bookingId = '', previewData = [] }) => {
  console.log('🚀 ~ InvoiceHajjUmrahHistory ~ previewData:', previewData);
  //   const orderedTicketHistory = previewData.sort(
  //     (a, b) => b.ticketSlNo - a.ticketSlNo
  //   );

  //   return (
  //     <Tabs
  //       defaultActiveKey={1}
  //       id="uncontrolled-tab-example"
  //       className="mb-3 custom-tab">
  //       {orderedTicketHistory.length > 1 && (
  //         <Tab title={'Ticket History'} eventKey={0}>
  //           <TicketHistoryTreeView bookingId={bookingId} />
  //         </Tab>
  //       )}
  //       {orderedTicketHistory
  //         ?.map((ticket, idx) => {
  //           return (
  //             <Tab key={idx} eventKey={idx + 1} title={ticket?.ticketName}>
  //               <TicketDetails ticket={ticket} currentTicket={idx === 0} />
  //             </Tab>
  //           );
  //         })
  //         .reverse()}
  //     </Tabs>
  //   );
  // };

  return (
    <>
      <div className="table-responsive">
        <h6>Tour Booking Info</h6>
        <table className="table table-borderless table-information">
          <tbody>
            <tr className="title">
              <th>Booking Id</th>
              <th>Booking Date</th>
              <th>packageName</th>
              <th>Package Code</th>
              <th>Name</th>
              <th>mobileNumber</th>
            </tr>

            <tr className="data">
              <td>{previewData?.bookingNumber}</td>
              <td>{previewData?.bookingDate}</td>
              {/* <td>
              {previewData?.bookingDate
                ? prettyDateTime(previewData?.bookingDate)
                : 'N/A'}
            </td>{' '} */}
              <td>{previewData?.packageName}</td>
              <td>{previewData?.packageCode}</td>
              <td>{previewData?.name}</td>
              <td>{previewData?.mobileNumber}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="table-responsive">
        {/* <h6>Tour Booking Info</h6> */}
        <table className="table table-borderless table-information">
          <tbody>
            <tr className="title">
              <th>Email</th>
              <th>Address</th>
              <th>Package Mode</th>
              <th>Travel Mode</th>
              <th>No Of Nights</th>
              <th>No Of Days</th>
            </tr>

            <tr className="data">
              <td>{previewData?.email}</td>
              <td>{previewData?.address}</td>
              {/* <td>
              {previewData?.bookingDate
                ? prettyDateTime(previewData?.bookingDate)
                : 'N/A'}
            </td>{' '} */}
              <td>{previewData?.packageMode}</td>
              <td>{previewData?.travelMode}</td>
              <td>{previewData?.noOfNights}</td>
              <td>{previewData?.noOfDays}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="table-responsive">
        {/* <h6>Tour Booking Info</h6> */}
        <table className="table table-borderless table-information">
          <tbody>
            <tr className="title">
              <th>Journey Date</th>
              <th>No Of Adults</th>
              <th>No Of Childs</th>
              <th>No Of Travellers</th>
              <th>Tour Direction</th>
              <th>tourPackageId</th>
            </tr>

            <tr className="data">
              <td>{previewData?.journeyDate}</td>
              <td>{previewData?.noOfAdults}</td>
              {/* <td>
              {previewData?.bookingDate
                ? prettyDateTime(previewData?.bookingDate)
                : 'N/A'}
            </td>{' '} */}
              <td>{previewData?.noOfChilds}</td>
              <td>{previewData?.noOfTravellers}</td>
              <td>{previewData?.tourDirection}</td>
              <td>{previewData?.tourPackageId}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default InvoiceHajjUmrahHistory;
