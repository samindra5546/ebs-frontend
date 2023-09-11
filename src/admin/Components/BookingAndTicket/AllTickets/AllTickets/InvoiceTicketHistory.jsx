import { useQuery } from "@tanstack/react-query";
import { Tab, Tabs } from "react-bootstrap";
import TicketDetails from "./TicketDetails";

const InvoiceTicketHistory = ({ bookingId = "" }) => {
  const { data: { data: ticketHistory = [] } = {} } = useQuery([
    `/api/AllTicket/GetETicketHistory/${bookingId}`,
  ]);

  const orderedTicketHistory = ticketHistory.sort(
    (a, b) => b.ticketSlNo - a.ticketSlNo,
  );

  return (
    <Tabs
      defaultActiveKey={0}
      id="uncontrolled-tab-example"
      className="mb-3 custom-tab"
    >
      {orderedTicketHistory
        ?.map((ticket, idx) => {
          return (
            <Tab key={idx} eventKey={idx} title={ticket?.ticketName}>
              <TicketDetails ticket={ticket} currentTicket={idx === 0} />
            </Tab>
          );
        })
        .reverse()}
    </Tabs>
  );
};

export default InvoiceTicketHistory;
