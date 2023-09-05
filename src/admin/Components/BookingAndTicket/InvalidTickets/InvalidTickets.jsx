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

const columns = [
  {
    field: "userId",
    headerName: (
      <span>
        User <br /> ID
      </span>
    ),
  },
  {
    field: "bookingCode",
    headerName: (
      <span>
        Booking <br /> ID
      </span>
    ),
  },
  {
    field: "supplierPNR",
    headerName: (
      <span>
        Supplier <br /> PNR
      </span>
    ),
  },
  {
    field: "airlinePNR",
    headerName: (
      <span>
        Airline <br /> PNR
      </span>
    ),
  },
  {
    field: "issueDate",
    headerName: (
      <span>
        Issue <br /> Date &
        <br /> Time
      </span>
    ),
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
    headerName: "Airline",
  },
  {
    field: "route",
    headerName: "Route",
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
    headerName: (
      <span>
        Flight <br /> Date
      </span>
    ),
  },
  {
    field: "tripType",
    headerName: (
      <span>
        Trip <br /> Type
      </span>
    ),
  },
  {
    field: "pax",
    headerName: "Pax",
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
    headerName: (
      <span>
        Primary <br /> Traveler <br /> Name
      </span>
    ),
  },
  {
    field: "primaryTravelerPhone",
    headerName: (
      <span>
        Primary <br /> Traveler <br /> Phone
      </span>
    ),
  },
  {
    field: "status",
    headerName: "Status",
  },
  {
    field: "reissuedBy",
    headerName: (
      <span>
        Reissued <br /> By
      </span>
    ),
  },
  {
    field: "action",
    headerName: "Action",
    bodyClasses: "text-center",
    renderCell: () => {
      return (
        <Link to={"/invoice-registry"} title="View Details">
          <AiFillEye className="text-primary fs-3" />
        </Link>
      );
    },
  },
];

const InvalidTickets = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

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
