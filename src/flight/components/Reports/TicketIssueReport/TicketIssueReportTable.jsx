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

export const TicketIssueReportTable = ({ allData, allDataLoading }) => {
  const { page, size } = useUrlPagination();

  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary text-center">
          <tr style={{ whiteSpace: "nowrap", fontWeight: "bold" }}>
            <td rowSpan={3}>SL</td>
            <td colSpan={3}>Sales Details</td>
            <td colSpan={4}>User Info</td>
            <td colSpan={14}>Ticket Info</td>
            <td colSpan={6}>Passenger Info</td>
            <td colSpan={15}>Flight Info</td>
            <td colSpan={2}></td>
          </tr>
          <tr>
            <th rowSpan={2}>Document ID</th>
            <th rowSpan={2}>Document Type</th>
            <th rowSpan={2}>Purpose</th>
            <th rowSpan={2}>User ID</th>
            <th rowSpan={2}>User Name</th>
            <th rowSpan={2}>User Mobile</th>
            <th rowSpan={2}>User Email</th>
            <th rowSpan={2}>Booking ID</th>
            <th colSpan={3}>Posting Info</th>
            <th colSpan={2}>Booking Date &amp; Time</th>
            <th colSpan={2}>Issue Date &amp; Time</th>
            <th rowSpan={2}>Trip Type</th>
            <th colSpan={2}>Supplier Info</th>
            <th rowSpan={2}>Supplier PNR</th>
            <th rowSpan={2}>Airline PNR</th>
            <th rowSpan={2}>Ticket Count</th>
            <th rowSpan={2}>E-Ticket Number</th>
            <th rowSpan={2}>Name</th>
            <th rowSpan={2}>Mobile</th>
            <th rowSpan={2}>Email</th>
            <th rowSpan={2}>Type</th>
            <th rowSpan={2}>Passport/Docs</th>
            <th colSpan={3}>Route</th>
            <th rowSpan={2}>Category</th>
            <th rowSpan={2}>Stops Over</th>
            <th rowSpan={2}>Segment Count</th>
            <th rowSpan={2}>Total Segment</th>
            <th colSpan={2}>All Departures</th>
            <th colSpan={2}>All Arrivals</th>
            <th rowSpan={2}>Carrier</th>
            <th rowSpan={2}>Cabin Class</th>
            <th rowSpan={2}>RBD</th>
            <th rowSpan={2}>Ticket Status</th>
            <th rowSpan={2}>Sub Total Per Ticket</th>
            <th rowSpan={2}>Sub Total PNR</th>
          </tr>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>User</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
            <th>Supplier Name</th>
            <th>Supplier Type</th>
            <th>Departure City</th>
            <th>Arrival City </th>
            <th>Details</th>
            <th>Date</th>
            <th>Time</th>
            <th>Date</th>
            <th>Time</th>
          </tr>
        </thead>
        {allDataLoading ? (
          <TableLoaderSkeleton />
        ) : (
          <tbody>
            {allData?.data?.lenght === 0 && <TableEmptyMessage />}
            {allData?.data?.map((data, i) => (
              <Fragment key={i}>
                <tr>
                  <td>{(page - 1) * size + (i + 1)}</td>
                  <td>{data?.documentId}</td>
                  <td>{data?.documentType}</td>
                  <td>{data?.purpose}</td>
                  <td>{data?.userId}</td>
                  <td>{data?.userName}</td>
                  <td>{data?.userMobile}</td>
                  <td>{data?.userEmail}</td>
                  <td>{data?.bookingId}</td>
                  <td>{dateFormatter(data?.postingDate)}</td>
                  <td>{timeFormatter(data?.postingDate)}</td>
                  <td>{data?.user}</td>
                  <td>{dateFormatter(data?.bookingDate)}</td>
                  <td>{timeFormatter(data?.bookingDate)}</td>
                  <td>{dateFormatter(data?.issueDate)}</td>
                  <td>{timeFormatter(data?.issueDate)}</td>
                  <td>{data?.tripType}</td>
                  <td>{data.supplierName}</td>
                  <td>{data.supplierType}</td>
                  <td>{data.supplierPNR}</td>
                  <td>{data.airlinePNR}</td>
                  <td>{data.ticketCount}</td>
                  <td></td>
                  <td>Name</td>
                  <td>016********</td>
                  <td>Email</td>
                  <td>Type</td>
                  <td>Pass</td>
                  <td>{data?.departureCity}</td>
                  <td>{data?.arrivalCity}</td>
                  <td>{data?.routeDetails}</td>
                  <td>{data?.category}</td>
                  <td>{data?.stopsOver}</td>
                  <td>{data?.segmentCount}</td>
                  <td>{data?.totalSegment}</td>
                  <td>{dateFormatter(data?.departureDate)}</td>
                  <td>{timeFormatter(data?.departureDate)}</td>
                  <td>{dateFormatter(data?.arrivalDate)}</td>
                  <td>{timeFormatter(data?.arrivalDate)}</td>
                  <td>{data?.carrier}</td>
                  <td>{data?.cabinClass}</td>
                  <td>{data?.rbd}</td>
                  <td>Status</td>
                  <td>STPT</td>
                  <td>{data?.subTotalPNR}</td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allData?.totalPages}
        totalRecords={allData?.totalRecords}
      />
    </Fragment>
  );
};

