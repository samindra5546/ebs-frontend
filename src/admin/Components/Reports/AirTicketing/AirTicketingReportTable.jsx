import useUrlPagination from "../../../../hooks/useUrlPagination";
import { prettyDateTime } from "../../../../helpers/dateFormatter";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";

export const AirTicketingReportTable = ({
  allFilterData,
  filterDataLoading,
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
      field: "userCode",
      headerName: "User ID",
      headerClasses: "sticky-start",
    },
    {
      field: "paxName",
      headerName: "Pax Name",
    },
    {
      field: "bookingCode",
      headerName: "Booking Code",
    },
    {
      field: "bookingType",
      headerName: "Booking Type",
    },
    {
      field: "bookingDate",
      headerName: "Booking Date",
      renderCell: ({ value }) => prettyDateTime(value),
    },
    {
      field: "issueDate",
      headerName: "Issue Date",
    },
    {
      field: "cancelationDate",
      headerName: "Cancellation Date",
    },
    {
      field: "reissueDate",
      headerName: "Reissue Date",
    },
    {
      field: "refundRequestDate",
      headerName: "Refund Request Date",
    },
    {
      field: "departureDate",
      headerName: "Departure Date Time",
      renderCell: ({ value }) => prettyDateTime(value),
    },
    {
      field: "arrivalDate",
      headerName: "Arrival Date Time",
      renderCell: ({ value }) => prettyDateTime(value),
    },
    {
      field: "route",
      headerName: "Route",
    },
    {
      field: "sector",
      headerName: "Sector",
    },
    {
      field: "supplierPNR",
      headerName: "PNR",
    },
    {
      field: "airline",
      headerName: "Airline",
    },
    {
      field: "baseFare",
      headerName: "Base Fare",
    },
    {
      field: "tax",
      headerName: "TAX",
    },
    {
      field: "ait",
      headerName: "AIT",
    },
    {
      field: "grossFare",
      headerName: "Gross Fare",
    },
    {
      field: "ticketStatus",
      headerName: "Status",
      renderCell: ({ value }) =>
        value === "Pending" ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> {value}
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> {value}
          </div>
        ),
    },
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={allFilterData?.data}
        tableLoading={filterDataLoading}
      />
      <TablePagination
        totalPages={allFilterData?.totalPages}
        totalRecords={allFilterData?.totalRecords}
      />
    </>
  );
};
