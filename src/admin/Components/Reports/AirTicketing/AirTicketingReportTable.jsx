import useUrlPagination from "../../../../hooks/useUrlPagination";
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
      field: "userId",
      headerName: "User ID",
    },
    {
      field: "paxName",
      headerName: "Pax Name",
    },
    {
      field: "bookingType",
      headerName: "Booking Type",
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
      field: "cancellationDate",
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
      field: "departureDateTime",
      headerName: "Departure Date Time",
    },
    {
      field: "arrivalDateTime",
      headerName: "Arrival Date Time",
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
      field: "pnr",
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
      field: "status",
      headerName: "Status",
    }
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={allFilterData?.data}
        tableLoading={filterDataLoading}
      />
      <TablePagination totalPages={allFilterData?.totalPages} />
    </>
  );
};
