import { useQuery } from "@tanstack/react-query";
import React, { Fragment, useState } from "react";
import { AiFillEye } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter,
} from "../../../../utilities/dateFormatter";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import useUrlPagination from "../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import { notifyError } from "../../SharedLayouts/Toaster";
import AdvanceFilterIcon from "../../Common/AdvanceFilter/AdvanceFilterIcon";
import AdvanceFilter from "../../Common/AdvanceFilter/AdvanceFilter";

const CancelledTickets = () => {
  const { page, size, searchParam } = useUrlPagination();
  const { pathname } = useLocation();

  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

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
      field: "platformType",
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
      field: "issueDate",
      headerName: "Issue date & time",
      renderCell: ({ value }) => {
        return (
          <>
            {value && dateFormatter(value)} <br />
            {value && timeFormatter(value)}
          </>
        );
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
      renderCell: ({ value }) => {
        return value?.split(",")?.map((r, i) => {
          return (
            <p key={i} className="m-0">
              {r}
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
      field: "cancelledBy",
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

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/CancelledTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    },
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu={"Cancelled Tickets"}
        motherMenu={"Bookings & Tickets"}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">Cancelled Tickets</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText={"Enter booking id"} />
              <AdvanceFilterIcon
                show={show}
                handleShow={handleShow}
                handleClose={handleClose}
              />
            </div>
          </div>
          <div>
            <AdvanceFilter
              show={show}
              setAdvanceSearchQuery={setAdvanceSearchQuery}
            />
          </div>
          <div className="card-body custom-table table-container">
            <CustomTable
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
              columns={columns}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CancelledTickets;
