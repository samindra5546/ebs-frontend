import React from "react";
import { AiFillEye } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import { prettyDateTime } from "../../../../utilities/dateFormatter";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import CustomTable from "../../Common/TableComponents/CustomTable";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const ManuallyIssuedTicketsTable = ({
  allExpiredBookingData,
  allExpiredBookingLoading,
  page,
  size,
  setPage,
  setSize,
}) => {
  const { pathname } = useLocation();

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
      field: "platformType",
    },
    {
      field: "supplierPNR",
    },
    {
      field: "airlinePNR",
    },
    {
      field: "bookingDate",
      renderCell: ({ value }) => {
        return prettyDateTime(value);
      },
    },
    {
      field: "airline",
    },
    {
      field: "route",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((route, idx) => {
          return (
            <p key={idx} className="m-0">
              {route}
            </p>
          );
        });
      },
    },
    {
      field: "flightDate",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((date, idx) => {
          return (
            <p key={idx} className="m-0">
              {prettyDateTime(date, true)}
            </p>
          );
        });
      },
    },
    {
      field: "pax",
    },
    {
      field: "primaryTravelerName",
    },
    {
      field: "primaryTravelerPhone",
    },
    {
      field: "tripType",
    },
    {
      field: "customerStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "bookingStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "paymentStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "ticketStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "refundStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "reissueStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "actions",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => (
        <Link
          to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
          title="View Details"
        >
          <AiFillEye className="text-primary fs-3" />
        </Link>
      ),
    },
  ];
  return (
    <div>
      <div className="table-container">
        <CustomTable
          columns={columns}
          data={allExpiredBookingData?.data}
          tableLoading={allExpiredBookingLoading}
        />
      </div>
      {!!allExpiredBookingData?.totalRecords && (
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
            totalPages={allExpiredBookingData?.totalPages}
          />
        </div>
      )}
    </div>
  );
};

export default ManuallyIssuedTicketsTable;
