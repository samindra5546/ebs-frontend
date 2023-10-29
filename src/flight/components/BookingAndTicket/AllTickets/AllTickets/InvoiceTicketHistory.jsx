import { useQuery } from "@tanstack/react-query";
import { Tab, Tabs } from "react-bootstrap";
import TicketDetails from "./TicketDetails";
import TicketHistoryTreeView from "./TicketHistoryTreeView";

const InvoiceTicketHistory = ({ bookingId = "" }) => {
  const { data: { data: ticketHistory = [] } = {} } = useQuery([
    `/api/AllTicket/GetETicketHistory/${bookingId}`,
  ]);
  const orderedTicketHistory = ticketHistory.sort(
    (a, b) => b.ticketSlNo - a.ticketSlNo,
  );

  // getting Ticket histoy data
  const {
    data: { data: ticketHistoryData = [] } = {},
    refetch: ticketHistoryDataRefetch,
  } = useQuery([`/api/Booking/BookingTreeViewHistory/${30990}`], {
    enabled: !!bookingId,
  });

  return (
    <Tabs
      defaultActiveKey={0}
      id="uncontrolled-tab-example"
      className="mb-3 custom-tab"
    >
      {orderedTicketHistory.length > 1 && (
        <Tab title={"Ticket History"} eventKey={0}>
          <TicketHistoryTreeView
            treeData={ticketHistoryData}
            // contextActions={contextActions}
          />
        </Tab>
      )}
      {orderedTicketHistory
        ?.map((ticket, idx) => {
          return (
            <Tab key={idx} eventKey={idx + 1} title={ticket?.ticketName}>
              <TicketDetails ticket={ticket} currentTicket={idx === 0} />
            </Tab>
          );
        })
        .reverse()}
    </Tabs>
  );
};

export default InvoiceTicketHistory;
