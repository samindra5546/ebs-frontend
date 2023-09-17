import useUrlPagination from "../../../../hooks/useUrlPagination";
import { prettyDateTime } from "../../../../helpers/dateFormatter";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";

export const VoidReportTable = ({ allFilterData, filterDataLoading }) => {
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
      headerName: "Booking Date",
    },
    {
      field: "issueDate",
      headerName: "Issue Date",
    },
    {
      field: "flightDate",
      headerName: "Flight Date",
      renderCell: ({ value }) => prettyDateTime(value),
    },
    {
      field: "voidDate",
      headerName: "Void Date",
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
      field: "sector",
      headerName: "Sector",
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
      headerName: "Airline PNR",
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
      headerName: "AIT",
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
      field: "voidCharge",
      headerName: "Void Charge",
    },
    {
      field: "adminFee",
      headerName: "Admin Fee",
    },
    {
      field: "refundAmount",
      headerName: "Refund Amount",
    },
    {
      field: "refundType",
      headerName: "Refund Type",
    },
    {
      field: "voidStatus",
      headerName: "Void Status",
      renderCell: ({ value }) =>
        value === "Adjusted" ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> {value}
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> {value}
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
