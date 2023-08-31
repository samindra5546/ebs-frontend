import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import React, { Fragment } from "react";
import { AiFillEye } from "react-icons/ai";
import { Link } from "react-router-dom";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../SharedLayouts/PageTitle";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { notifyError } from "../../SharedLayouts/Toaster";

const VoidTickets = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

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
      field: "issueDate",
      headerName: "Issue date & time",
      renderCell: ({ value }) => {
        return (
          <p className="m-0">
            {value && moment(value).format("DD-MM-YYYY")} <br />
            {value && moment(value).format("HH:mm")}
          </p>
        );
      },
    },
    {
      field: "airline",
    },
    {
      field: "route",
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
      field: "flightDate",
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
      field: "tripType",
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
      field: "customerStatus",
    },
    {
      field: "status",
    },
    {
      field: "voidedBy",
    },
    {
      field: "action",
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

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/VoidTicket/GetAll?BookingId=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu={"Void Tickets"}
        motherMenu={"Bookings And Tickets"}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Void Tickets</h4>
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

export default VoidTickets;
