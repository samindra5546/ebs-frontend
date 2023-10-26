import React, { Fragment } from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import TablePagination from "../../Common/TableComponents/TablePagination";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import {
  dateFormatter,
  timeFormatter,
} from "../../../../utilities/dateFormatter";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";

const ReissueReportTable = ({
  allReissueReportData,
  allReissueReportLoading,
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
            <td colSpan={12}></td>
            <td colSpan={2}>Booking Date & Time</td>
            <td colSpan={2}>Issue Date & Time</td>
            <td colSpan={3}>Re-Issue Route</td>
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
            <th>Trip Type</th>
            <th>Carrier</th>
            <th>Supplier</th>
            <th>Airline PNR</th>
            <th>Supplier PNR</th>
            <th>Public Gross Fare</th>
            <th>Total Add-On Charge</th>
            <th>Previous Sub-Total</th>
            <th>Offer Discount</th>
            <th>Special Discount</th>
            <th>Public Net Fare</th>
            <th>Reissue Ticket Number</th>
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
            <th>Re-issue Type</th>
            <th>Segment Count</th>
            <th>Airline</th>
            <th>Supplier</th>
            <th>Airline PNR</th>
            <th>Supplier PNR</th>
            <th>Re-issued Public Gross Fare</th>
            <th>Reissued Add-ons</th>
            <th>Reissued Sub-Total</th>
            <th>Public Price Difference</th>
            <th>Total Re-Issue Penalty</th>
            <th>FirstTrip Service Charge for Re-Issue</th>
            <th>Other Charges for Re-Issue</th>
            <th>Re-Issue Invoice Amount</th>
            <th>Ticket Status</th>
          </tr>
        </thead>
        {allReissueReportLoading ? (
          <TableLoaderSkeleton />
        ) : (
          <tbody>
            {allReissueReportData?.data?.length === 0 && <TableEmptyMessage />}
            {allReissueReportData?.data?.map((data, i) => (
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
                  <td>{data?.tripType}</td>
                  <td>{data?.carrier}</td>
                  <td>{data?.supplier}</td>
                  <td>{data?.airLinePNR}</td>
                  <td>{data?.supplierPNR}</td>
                  <td>{data?.publicGrossFare}</td>
                  <td>{data?.totalAddOnCharge}</td>
                  <td>{data?.previousSubTotal}</td>
                  <td>{data?.offerDiscount}</td>
                  <td>{data?.specialDiscount}</td>
                  <td>{data?.publicNetFare}</td>
                  <td>{data?.reissueTicketNumber}</td>
                  <td>{dateFormatter(data?.reissueBookingDate)}</td>
                  <td>{timeFormatter(data?.reissueBookingDate)}</td>
                  <td>{dateFormatter(data?.reissueIssueDate)}</td>
                  <td>{timeFormatter(data?.reissueIssueDate)}</td>
                  <td>{data?.reissueDepartureCity}</td>
                  <td>{data?.reissueArrivalCity}</td>
                  <td>{data?.reissueRouteDetails}</td>
                  <td>{dateFormatter(data?.reissueDepartureDate)}</td>
                  <td>{timeFormatter(data?.reissueDepartureDate)}</td>
                  <td>{dateFormatter(data?.reissueArrivalDate)}</td>
                  <td>{timeFormatter(data?.reissueArrivalDate)}</td>
                  <td>{data?.reissueTripType}</td>
                  <td>{data?.reissueSegmentCount}</td>
                  <td>{data?.reissueAirline}</td>
                  <td>{data?.reissueSupplier}</td>
                  <td>{data?.reissueAirLinePNR}</td>
                  <td>{data?.reissueSupplierPNR}</td>
                  <td>{data?.reissuedPublicGrossFare}</td>
                  <td>{data?.reissuedAddOns}</td>
                  <td>{data?.reissuedSubTotal}</td>
                  <td>{data?.publicPriceDifference}</td>
                  <td>{data?.totalReIssuePenalty}</td>
                  <td>{data?.firstTripServiceChargeforReIssue}</td>
                  <td>{data?.otherChargesforReIssue}</td>
                  <td>{data?.reIssueInvoiceAmount}</td>
                  <td>{data?.ticketStatus}</td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allReissueReportData?.totalPages}
        totalRecords={allReissueReportData?.totalRecords}
      />
    </Fragment>
  );
};

export default ReissueReportTable;
