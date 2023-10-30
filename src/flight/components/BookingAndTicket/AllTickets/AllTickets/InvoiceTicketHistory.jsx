import { useQuery } from "@tanstack/react-query";
import { Tab, Tabs } from "react-bootstrap";
import TicketDetails from "./TicketDetails";
import TicketHistoryTreeView from "./TicketHistoryTreeView";
import { useState } from "react";

const InvoiceTicketHistory = ({ bookingId = "" }) => {
  // const [ticketBookingId, setTicketBookingId] = useState("");
  // console.log(ticketBookingId);

  const { data: { data: ticketHistory = [] } = {} } = useQuery([
    `/api/AllTicket/GetETicketHistory/${bookingId}`,
  ]);
  const orderedTicketHistory = ticketHistory.sort(
    (a, b) => b.ticketSlNo - a.ticketSlNo,
  );

  // // getting Ticket histoy data
  // const { data: { data: ticketHistoryData = [] } = {} } = useQuery(
  //   [`/api/Booking/BookingTreeViewHistory/${30990}`],
  //   {
  //     enabled: !!bookingId,
  //   },
  // );
  // // getting Ticket histoy details data
  // const { data: { data: ticketHistoryDetailsData = [] } = {} } = useQuery(
  //   [`/api/Booking/BookingTreeHistoryDetail/${ticketBookingId}`],
  //   {
  //     enabled: !!ticketBookingId,
  //   },
  // );

  // const contextActions = [
  //   {
  //     title: "Details",
  //     action: (node) => {
  //       node["action"] = "details";
  //       const splitTicketId = node.key.split("-");
  //       setTicketBookingId(splitTicketId[splitTicketId.length - 1]);
  //     },
  //   },
  // ];

  return (
    <Tabs
      defaultActiveKey={1}
      id="uncontrolled-tab-example"
      className="mb-3 custom-tab"
    >
      {orderedTicketHistory.length > 1 && (
        <Tab title={"Ticket History"} eventKey={0}>
          <TicketHistoryTreeView bookingId={bookingId} />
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
