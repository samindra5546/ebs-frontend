import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";

export const RouteWiseReportTable = ({ allFilterData, filterDataLoading }) => {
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
      field: "route",
      headerName: "Route",
    },
    {
      field: "sector",
      headerName: "Sector",
    },
    {
      field: "supplier",
      headerName: "Supplier",
    },
    {
      field: "carrier",
      headerName: "Carrier",
    },
    {
      field: "ticketCount",
      headerName: "Ticket Count",
    },
    {
      field: "grossSale",
      headerName: "Gross Sale",
    },
    {
      field: "netSale",
      headerName: "Net Sale",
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
