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

  const paxLength = allData?.data?.map((data) => data.paxInfoList.length);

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
            {allData?.data?.length === 0 && <TableEmptyMessage />}
            {allData?.data?.map((data, i) => (
              <Fragment key={i}>
                <tr>
                  <td rowSpan={paxLength[i] + 1}>
                    {(page - 1) * size + (i + 1)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>{data?.documentId}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.documentType}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.purpose}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.userId}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.userName}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.userMobile}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.userEmail}</td>
                  <td rowSpan={paxLength[i] + 1}>{data?.bookingId}</td>
                  <td rowSpan={paxLength[i] + 1}>
                    {dateFormatter(data?.postingDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>
                    {timeFormatter(data?.postingDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>{data?.user}</td>
                  <td rowSpan={paxLength[i] + 1}>
                    {dateFormatter(data?.bookingDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>
                    {timeFormatter(data?.bookingDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>
                    {dateFormatter(data?.issueDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>
                    {timeFormatter(data?.issueDate)}
                  </td>
                  <td rowSpan={paxLength[i] + 1}>{data?.tripType}</td>
                  <td rowSpan={paxLength[i] + 1}>{data.supplierName}</td>
                  <td rowSpan={paxLength[i] + 1}>{data.supplierType}</td>
                  <td rowSpan={paxLength[i] + 1}>{data.supplierPNR}</td>
                  <td rowSpan={paxLength[i] + 1}>{data.airlinePNR}</td>
                  <td rowSpan={paxLength[i] + 1}>{data.ticketCount}</td>
                </tr>
                {data.paxInfoList.map((pax, index) => (
                  <tr key={index}>
                    {index === 0 ? (
                      <>
                        <td>{pax.ticketNumber}</td>
                        <td>{pax.paxName}</td>
                        <td>{pax.paxMobile}</td>
                        <td>{pax.paxEmail}</td>
                        <td>{pax.paxType}</td>
                        <td>{pax.paxPassport}</td>
                        <td rowSpan={paxLength[i] + 1}>
                          {data?.departureCity}
                        </td>
                        <td rowSpan={paxLength[i] + 1}>{data?.arrivalCity}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.routeDetails}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.category}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.stopsOver}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.segmentCount}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.totalSegment}</td>
                        <td rowSpan={paxLength[i] + 1}>
                          {dateFormatter(data?.departureDate)}
                        </td>
                        <td rowSpan={paxLength[i] + 1}>
                          {timeFormatter(data?.departureDate)}
                        </td>
                        <td rowSpan={paxLength[i] + 1}>
                          {dateFormatter(data?.arrivalDate)}
                        </td>
                        <td rowSpan={paxLength[i] + 1}>
                          {timeFormatter(data?.arrivalDate)}
                        </td>
                        <td rowSpan={paxLength[i] + 1}>{data?.carrier}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.cabinClass}</td>
                        <td rowSpan={paxLength[i] + 1}>{data?.rbd}</td>
                        <td>{pax.ticketStatus}</td>
                        <td>{pax.subTotalPerTicket}</td>
                        <td rowSpan={paxLength[i] + 1}>{data.subTotalPNR}</td>
                      </>
                    ) : (
                      <>
                        <td>{pax.ticketNumber}</td>
                        <td>{pax.paxName}</td>
                        <td>{pax.paxMobile}</td>
                        <td>{pax.paxEmail}</td>
                        <td>{pax.paxType}</td>
                        <td>{pax.paxPassport}</td>
                        <td>{pax.ticketStatus}</td>
                        <td>{pax.subTotalPerTicket}</td>
                      </>
                    )}
                  </tr>
                ))}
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

