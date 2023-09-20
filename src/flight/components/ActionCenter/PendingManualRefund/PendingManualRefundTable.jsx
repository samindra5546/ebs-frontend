import moment from "moment";
import React from "react";
import { AiFillEye } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";

const PendingManualRefundTable = ({
  allPendingManualRefundData,
  allPendingManualRefundLoading,
  page,
  size,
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
        return value ? moment(value).format("DD MMM, YYYY - hh:mm a") : null;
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
        return value ? moment(value).format("DD MMM, YYYY - hh:mm a") : null;
      },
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
      field: "tripType",
    },
    {
      field: "customerStatus",
    },
    {
      field: "bookingStatus",
    },
    {
      field: "paymentStatus",
    },
    {
      field: "ticketStatus",
    },
    {
      field: "refundStatus",
    },
    {
      field: "reissueStatus",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => {
        return (
          <Link
            to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
            title="View Details"
          >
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
        data={allPendingManualRefundData?.data}
        tableLoading={allPendingManualRefundLoading}
      />

      <TablePagination
        totalPages={allPendingManualRefundData?.totalPages}
        totalRecords={allPendingManualRefundData?.totalRecords}
      />
    </div>
  );
};

export default PendingManualRefundTable;
