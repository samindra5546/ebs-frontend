import React from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import { dateTimeFormatter } from "../../../../utilities/dateFormatter";

const ReissueReportTable = ({
  allReissueReportData,
  allReissueReportLoading,
}) => {
  const { page, size } = useUrlPagination();
  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "userId",
      headerName: "User ID",
    },
    {
      field: "userCode",
      headerName: "User Code",
    },
    {
      field: "userName",
      headerName: "User Name",
    },
    {
      field: "leadPax",
      headerName: "Lead Pax",
    },
    {
      field: "ticketNumber",
      headerName: "Ticket Number",
    },
    {
      field: "bookingDate",
      headerName: "Booking date & time",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "issueDate",
      headerName: "Issue Date ",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "flightDate",
      headerName: "Flight Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "route",
      headerName: "Route",
    },
    {
      field: "tripType",
      headerName: "Trip Type",
    },

    {
      field: "reissueSegment",
      headerName: "Reissue Segment",
    },
    {
      field: "airline",
      headerName: "Airline",
    },
    {
      field: "bookingId",
      headerName: "Booking ID",
    },
    {
      field: "supplier",
      headerName: "Supplier",
    },
    {
      field: "airLinePNR",
      headerName: "AirLine PNR",
    },
    {
      field: "supplierPNR",
      headerName: "Supplier PNR",
    },
    {
      field: "base",
      headerName: "Base",
    },
    {
      field: "tax",
      headerName: "Tax",
    },
    {
      field: "ait",
      headerName: "Ait",
    },
    {
      field: "grossFare",
      headerName: "Gross Fare",
    },
    {
      field: "discount",
      headerName: "Discount",
    },
    {
      field: "netFare",
      headerName: "Net Fare",
    },
    {
      field: "reissueTicketNumber",
      headerName: "Reissue Ticket Number",
    },
    {
      field: "reissueBookingDate",
      headerName: "Reissue Booking Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "reissueDate",
      headerName: "Reissue Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "reissueFlightDate",
      headerName: "Reissue Flight Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "reissueRoute",
      headerName: "Reissue Route",
    },
    {
      field: "reissueTripType",
      headerName: "Reissue Trip Type",
    },
    {
      field: "reissueSegmentCount",
      headerName: "Reissue Segment Counts",
    },
    {
      field: "reissueAirline",
      headerName: "Reissue Airline",
    },
    {
      field: "reissueBookingId",
      headerName: "Reissue Booking Id",
    },
    {
      field: "reissueSupplier",
      headerName: "Reissue Supplier",
    },
    {
      field: "reissueAirLinePNR",
      headerName: "Reissue Air Line PNR",
    },
    {
      field: "reissueSupplierPNR",
      headerName: "Reissue Supplier PNR",
    },
    {
      field: "reissueBase",
      headerName: "Reissue Base",
    },
    {
      field: "reissueTax",
      headerName: "Reissue Tax",
    },
    {
      field: "reissueAIT",
      headerName: "Reissue AIT",
    },
    {
      field: "reissueGrossFare",
      headerName: "Reissue Gross Fare",
    },
    {
      field: "reissueDiscount",
      headerName: "Reissue Discount",
    },
    {
      field: "reissueCharge",
      headerName: "Reissue Charge",
    },
    {
      field: "adminFee",
      headerName: "Admin Fee",
    },
    {
      field: "reissuedAmount",
      headerName: "Reissued Amount",
    },
    {
      field: "reissueStatus",
      headerName: "Reissue Status",
    },
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={allReissueReportData?.data}
        tableLoading={allReissueReportLoading}
      />

      <TablePagination
        totalPages={allReissueReportData?.totalPages}
        totalRecords={allReissueReportData?.totalRecords}
      />
    </>
  );
};

export default ReissueReportTable;
