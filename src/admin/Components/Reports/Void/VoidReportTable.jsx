import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";

export const VoidReportTable = ({
  allCheapestFlights,
  cheapestFlightsLoading,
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
      field: "username",
      headerName: "User Name"
    },
    {
      field: "leadPax",
      headerName: "Lead Pax"
    },
    {
      field: "ticketNumber",
      headerName: "Ticket Number"
    },
    {
      field: "bookingDate",
      headerName: "Booking Date"
    },
    {
      field: "issueDate",
      headerName: "Issue Date"
    },
    {
      field: "flightDate",
      headerName: "Flight Date"
    },
    {
      field: "voidDate",
      headerName: "Void Date"
    },
    {
      field: "route",
      headerName: "Route"
    },
    {
      field: "tripType",
      headerName: "Trip Type"
    },
    {
      field: "sector",
      headerName: "Sector"
    },
    {
      field: "airline",
      headerName: "Airline"
    },
    {
      field: "bookingId",
      headerName: "Booking ID"
    },
    {
      field: "supplier",
      headerName: "Supplier"
    },
    {
      field: "airlinePnr",
      headerName: "Airline PNR"
    },
    {
      field: "supplierPnr",
      headerName: "Supplier PNR"
    },
    {
      field: "base",
      headerName: "Base"
    },
    {
      field: "tax",
      headerName: "Tax"
    },
    {
      field: "ait",
      headerName: "AIT"
    },
    {
      field: "grossFare",
      headerName: "Gross Fare"
    },
    {
      field: "discount",
      headerName: "Discount"
    },
    {
      field: "netFare",
      headerName: "Net Fare"
    },
    {
      field: "voidCharge",
      headerName: "Void Charge"
    },
    {
      field: "adminFee",
      headerName: "Admin Fee"
    },
    {
      field: "refundAmount",
      headerName: "Refund Amount"
    },
    {
      field: "refundType",
      headerName: "Refund Type"
    },
    {
      field: "voidStatus",
      headerName: "Void Status"
    },
    // {
    //   field: "isActive",
    //   headerName: "Status",
    //   bodyClasses: "text-center",
    //   renderCell: ({ value }) =>
    //     value ? (
    //       <div className="d-flex align-items-center">
    //         <i className="fa fa-circle text-success me-1"></i> Active
    //       </div>
    //     ) : (
    //       <div className="d-flex align-items-center">
    //         <i className="fa fa-circle text-danger me-1"></i> Inactive
    //       </div>
    //     ),
    // },
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={allCheapestFlights?.data}
        tableLoading={cheapestFlightsLoading}
      />
      <TablePagination totalPages={allCheapestFlights?.totalPages} />
    </>
  );
};
