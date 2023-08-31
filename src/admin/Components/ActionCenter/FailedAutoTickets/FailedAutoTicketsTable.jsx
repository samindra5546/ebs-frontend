import moment from "moment";
import React from "react";
import { AiFillEye } from "react-icons/ai";
import { Link } from "react-router-dom";
import CustomTable from "../../Common/TableComponents/CustomTable";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const FailedAutoTicketsTable = ({
  allFailedAutoTicketData,
  allFailedAutoTicketLoading,
  page,
  size,
  setPage,
  setSize,
}) => {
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
      field: "bookingCode",
      headerName: "Booking ID",
    },
    {
      field: "supplierName",
    },
    {
      field: "supplierPNR",
    },
    {
      field: "airlinePNR",
    },
    {
      field: "bookingDate",
      headerName: "Booking date & time",
      renderCell: ({ value }) => {
        return moment(value).format("DD MMM, YYYY - hh:mm a");
      },
    },
    {
      field: "airline",
    },
    {
      field: "route",
    },
    {
      field: "flightDate",
      renderCell: ({ value }) => {
        return moment(value).format("DD MMM, YYYY - hh:mm a");
      },
    },
    {
      field: "tripType",
    },
    {
      field: "pax",
      headerName: "Pax",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((p, i) => {
          return (
            <p key={i} className="m-0">
              {p}
            </p>
          );
        });
      },
    },
    {
      field: "primaryTravelerName",
    },
    {
      field: "primaryTravelerPhone",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => {
        return (
          <Link to={`/invoice-registry/${row?.id}`} title="View Details">
            <AiFillEye className="text-primary fs-3" />
          </Link>
        );
      },
    },
  ];
  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={allFailedAutoTicketData?.data}
        tableLoading={allFailedAutoTicketLoading}
      />
      {!!allFailedAutoTicketData?.totalRecords && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
              name="page"
              id="page"
              className="form-select"
              onChange={(e) => setSize(e.target.value)}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          <ReactPagination
            currentPage={page}
            setCurrentPage={setPage}
            totalPages={allFailedAutoTicketData?.totalPages}
          />
        </div>
      )}
    </div>
  );
};

export default FailedAutoTicketsTable;
