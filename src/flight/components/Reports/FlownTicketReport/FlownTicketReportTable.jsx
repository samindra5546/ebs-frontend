import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Common/TableComponents/TablePagination";
import {
  dateFormatter,
  timeFormatter,
} from "../../../../utilities/dateFormatter";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { Table } from "react-bootstrap";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";

const FlownTicketReportTable = ({
  allFlownTicketPnrData,
  allFlownTicketPnrLoading,
}) => {
  const { page, size } = useUrlPagination();
  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary text-center">
          <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
            <td colSpan={2}></td>
            <td className="frozen-column"></td>
            <td colSpan={4}></td>
            <td colSpan={2}>Booking Date &amp; Time</td>
            <td colSpan={2}>Issue Date &amp; Time</td>
            <td colSpan={3}>Route</td>
            <td colSpan={2}>All Departures</td>
            <td colSpan={2}>All Arrivals</td>
          </tr>
          <tr>
            <th>SL</th>
            <th>User ID</th>
            <th style={{ position: "sticky", left: "0" }}>User Name</th>
            <th>Booking ID</th>
            <th>Pax Name</th>
            <th>Pax Type</th>
            <th>Ticket Number</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Departure City</th>
            <th>Arrival City</th>
            <th>Details</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Segment</th>
            <th>Trip Type</th>
            <th>Category</th>
            <th>Flown Route</th>
            <th>Flown Segment</th>
            <th>Airline</th>
            <th>Supplier</th>
            <th>Airline PNR</th>
            <th>Supplier PNR</th>
            <th>Public Base Fare</th>
            <th>Tax</th>
            <th>Public Gross Fare</th>
            <th>Add-Ons</th>
            <th>Offer Discount</th>
            <th>Special Discount</th>
            <th>Public Net Fare</th>
            <th>Ticket Status</th>
          </tr>
        </thead>
        {allFlownTicketPnrLoading ? (
          <TableLoaderSkeleton />
        ) : (
          <tbody>
            {allFlownTicketPnrData?.data?.length === 0 && <TableEmptyMessage />}
            {allFlownTicketPnrData?.data?.map((data, i) => (
              <React.Fragment key={i}>
                <tr>
                  <td>{(page - 1) * size + (i + 1)}</td>
                  <td>{data?.userId}</td>
                  <td className="frozen-column">{data?.userName}</td>
                  <td>{data?.bookingId}</td>
                  <td>{data?.leadPax}</td>
                  <td>{data?.paxType}</td>
                  <td>{data?.ticketNumber}</td>
                  <td>{dateFormatter(data?.bookingDate)}</td>
                  <td>{timeFormatter(data?.bookingDate)}</td>
                  <td>{dateFormatter(data?.issueDate)}</td>
                  <td>{timeFormatter(data?.issueDate)}</td>
                  <td>{data?.departureCity}</td>
                  <td>{data?.arrivalCity}</td>
                  <td>{data?.route}</td>
                  <td>{dateFormatter(data?.departureDate)}</td>
                  <td>{timeFormatter(data?.departureDate)}</td>
                  <td>{dateFormatter(data?.arrivalDate)}</td>
                  <td>{timeFormatter(data?.arrivalDate)}</td>
                  <td>{data?.segment}</td>
                  <td>{data?.tripType}</td>
                  <td>{data?.category}</td>
                  <td>{data?.flownRoute}</td>
                  <td>{data?.flownSegment}</td>
                  <td>{data?.airline}</td>
                  <td>{data?.supplier}</td>
                  <td>{data?.airLinePNR}</td>
                  <td>{data?.supplierPNR}</td>
                  <td>{data?.base}</td>
                  <td>{data?.tax}</td>
                  <td>{data?.grossFare}</td>
                  <td>{data?.addOns}</td>
                  <td>{data?.offerDiscount}</td>
                  <td>{data?.specialDiscount}</td>
                  <td>{data?.netFare}</td>
                  <td>{data?.ticketStatus}</td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allFlownTicketPnrData?.totalPages}
        totalRecords={allFlownTicketPnrData?.totalRecords}
      />
    </Fragment>
  );
};

export default FlownTicketReportTable;
