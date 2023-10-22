import { Fragment } from "react";
import {
  dateFormatter,
  timeFormatter,
} from "../../../../utilities/dateFormatter";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Common/TableComponents/TablePagination";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";

export const AirTicketingReportTable = ({
  allAirTicketingData,
  allAirTicketingLoading,
}) => {
  const { page, size } = useUrlPagination();

  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary text-center">
          <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
            <td colSpan={2}></td>
            <td className="frozen-column"></td>
            <td colSpan={2}></td>
            <td colSpan={2}>Booking Date &amp; Time</td>
            <td colSpan={2}>Issue Date &amp; Time</td>
            <td colSpan={2}>Cancel Date &amp; Time</td>
            <td colSpan={2}>Reissue Date &amp; Time</td>
            <td colSpan={2}>Refund Date &amp; Time</td>
            <td colSpan={2}>All Departures</td>
            <td colSpan={2}>All Arrivals</td>
          </tr>
          <tr>
            <th>SL</th>
            <th>User ID</th>
            <th style={{ position: "sticky", left: "0" }}>Pax Name</th>
            <th>Booking ID</th>
            <th>Ticket Number</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Departure City</th>
            <th>Arrival City</th>
            <th>Route</th>
            <th>Category</th>
            <th>Supplier PNR</th>
            <th>Airline PNR</th>
            <th>Carrier</th>
            <th>Public Base Fare</th>
            <th>Tax</th>
            <th>Public Gross Fare</th>
            <th>Ticket Status</th>
          </tr>
        </thead>
        {allAirTicketingLoading ? (
          <TableLoaderSkeleton />
        ) : (
          <tbody>
            {allAirTicketingData?.data?.length === 0 && <TableEmptyMessage />}
            {allAirTicketingData?.data?.map((data, i) => (
              <Fragment key={i}>
                <tr>
                  <td>{(page - 1) * size + (i + 1)}</td>
                  <td>{data?.userId}</td>
                  <td className="frozen-column">{data?.paxName}</td>
                  <td>{data?.bookingId}</td>
                  <td>{data?.ticketNumber}</td>
                  <td>{dateFormatter(data?.bookingDate)}</td>
                  <td>{timeFormatter(data?.bookingDate)}</td>
                  <td>{dateFormatter(data?.issueDate)}</td>
                  <td>{timeFormatter(data?.issueDate)}</td>
                  <td>{dateFormatter(data?.cancelationDate)}</td>
                  <td>{timeFormatter(data?.cancelationDate)}</td>
                  <td>{dateFormatter(data?.reissueDate)}</td>
                  <td>{timeFormatter(data?.reissueDate)}</td>
                  <td>{dateFormatter(data?.refundDate)}</td>
                  <td>{timeFormatter(data?.refundDate)}</td>
                  <td>{dateFormatter(data?.departureDate)}</td>
                  <td>{timeFormatter(data?.departureDate)}</td>
                  <td>{dateFormatter(data?.arrivalDate)}</td>
                  <td>{timeFormatter(data?.arrivalDate)}</td>
                  <td>{data?.route}</td>
                  <td>{data?.category}</td>
                  <td>{data?.supplierPNR}</td>
                  <td>{data?.airLinePNR}</td>
                  <td>{data?.carrier}</td>
                  <td>{data?.baseFare}</td>
                  <td>{data?.tax}</td>
                  <td>{data?.grossFare}</td>
                  <td>{data?.ticketStatus}</td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allAirTicketingData?.totalPages}
        totalRecords={allAirTicketingData?.totalRecords}
      />
    </Fragment>
  );
};
