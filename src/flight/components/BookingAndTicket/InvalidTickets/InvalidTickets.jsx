import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import React, { Fragment } from "react";
import { AiFillEye } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import useUrlPagination from "../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { notifyError } from "../../SharedLayouts/Toaster";
import { prettyDateTime } from "../../../../utilities/dateFormatter";

const InvalidTickets = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();
  const { pathname } = useLocation();

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/InvalidTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    },
  );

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
      field: "action",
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
    <Fragment>
      <PageTitle
        activeMenu={"Invalid Tickets"}
        motherMenu={"Bookings And Tickets"}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Invalid Tickets</h4>
            <TableSearchBar />
          </div>
          <div className="card-body custom-table">
            <CustomTable
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
              columns={columns}
            />

            {!!allTickets?.data?.data && (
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
                  totalPages={allTickets?.data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default InvalidTickets;
