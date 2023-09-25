import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { AiFillEye } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import TablePagination from "../../../Common/TableComponents/TablePagination";
import TableSearchBar from "../../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../../SharedLayouts/PageTitle";
import { notifyError } from "../../../SharedLayouts/Toaster";
import { convertToTitleCase } from "../../../../../utilities/helperUtils";
import { prettyDateTime } from "../../../../../utilities/dateFormatter";

const AllTicketsTable = () => {
  const { page, size, searchParam } = useUrlPagination();
  const { pathname } = useLocation();

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/AllTicket/GetAll?bookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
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
      field: "bookingCode",
      headerName: "Booking ID",
    },
    {
      field: "userId",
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
      headerName: "Issue Date & Time",
      renderCell: ({ value }) => {
        return (
          <>
            {value && moment(value).format("DD-MM-YYYY")} <br />
            {value && moment(value).format("HH:mm")}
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
      field: "ticketType",
      headerClasses: "text-center",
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
    <div className="all-ticket-page-container">
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
      ></PageTitle>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2 all-tickets-title-section">
            <h4 className="card-title">All Tickets List</h4>
            <TableSearchBar />
          </div>

          <div className="card-body table-container">
            <CustomTable
              columns={columns}
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllTicketsTable;
