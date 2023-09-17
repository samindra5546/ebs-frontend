import React from "react";
import useUrlPagination from "../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import { dateTimeFormatter } from "../../../../utilities/dateFormatter";

const FlownTicketPnrTable = ({
  allFlownTicketPnrData,
  allFlownTicketPnrLoading,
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
      field: "departureDate",
      headerName: "Departure Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "returnDate",
      headerName: "Return Date",
      renderCell: ({ value }) => {
        return dateTimeFormatter(value);
      },
    },
    {
      field: "route",
      headerName: "Route",
    },
    {
      field: "segment",
      headerName: "Segment",
    },
    {
      field: "flownRoute",
      headerName: "Flown Route",
    },
    {
      field: "flownSegment",
      headerName: "Flown Segment",
    },
    {
      field: "tripType",
      headerName: "Trip Type",
    },
    {
      field: "sector",
      headerName: "Sector",
    },
    {
      field: "carrier",
      headerName: "Carrier",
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
      field: "ticketStatus",
      headerName: "Ticket Status",
    },
    {
      field: "remarks",
      headerName: "Remarks",
    },
  ];
  return (
    <>
      <CustomTable
        columns={columns}
        data={allFlownTicketPnrData?.data}
        tableLoading={allFlownTicketPnrLoading}
      />

      <TablePagination
        totalPages={allFlownTicketPnrData?.totalPages}
        totalRecords={allFlownTicketPnrData?.totalRecords}
      />
    </>
  );
};

export default FlownTicketPnrTable;
