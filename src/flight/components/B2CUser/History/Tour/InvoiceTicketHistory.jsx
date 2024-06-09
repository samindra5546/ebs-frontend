import { Tab, Tabs } from 'react-bootstrap';
import TicketHistoryTreeView from '../Flight/TicketHistoryTreeView';
import TicketDetails from '../Flight/TicketDetails';

const InvoiceTicketHistory = ({ bookingId = '', previewData = [] }) => {
  console.log('🚀 ~ InvoiceTicketHistory ~ previewData:', previewData);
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

  return <h1>{previewData?.id}</h1>;
};

export default InvoiceTicketHistory;
