import { useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import useUrlPagination from "../../../../../hooks/useUrlPagination";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import TablePagination from "../../../Common/TableComponents/TablePagination";
import TableSearchBar from "../../../Common/TableComponents/TableSearchBar";
import { notifyError } from "../../../SharedLayouts/Toaster";

const columns = [
  {
    name: "userId",
    label: "User ID",
  },
  {
    name: "bookingId",
    label: "Booking ID",
  },
  {
    name: "supplierPNR",
    label: "Supplier PNR",
  },
  {
    name: "airlinePNR",
    label: "Airline PNR",
  },
  {
    name: "issueDateTime",
    label: "Issue Date & Time",
  },
  {
    name: "airline",
    label: "Airline",
  },
  {
    name: "route",
    label: "Route",
  },
  {
    name: "flightDate",
    label: "Flight Date",
  },
  {
    name: "tripType",
    label: "Trip Type",
  },
  {
    name: "pax",
    label: "Passengers",
  },
  {
    name: "primaryTravelerName",
    label: "Primary Traveler Name",
  },
  {
    name: "primaryTravelerPhone",
    label: "Primary Traveler Phone",
  },
  {
    name: "status",
    label: "Status",
  },
  {
    name: "ticketType",
    label: "Ticket Type",
  },
];

const dummyData = [
  {
    userId: 1,
    bookingId: "BK123456",
    supplierPNR: "SPNR789",
    airlinePNR: "APNR567",
    issueDateTime: "2023-08-10T09:00:00",
    airline: "Airline A",
    route: "City A to City B",
    flightDate: "2023-08-15",
    tripType: "One-way",
    pax: "John Doe, Jane Smith",
    primaryTravelerName: "John Doe",
    primaryTravelerPhone: "123-456-7890",
    status: "Confirmed",
    ticketType: "Electronic",
  },
  {
    userId: 2,
    bookingId: "BK789012",
    supplierPNR: "SPNR456",
    airlinePNR: "APNR123",
    issueDateTime: "2023-08-10T10:30:00",
    airline: "Airline B",
    route: "City X to City Y",
    flightDate: "2023-08-20",
    tripType: "Round-trip",
    pax: "Alice Johnson, Bob Williams",
    primaryTravelerName: "Alice Johnson",
    primaryTravelerPhone: "987-654-3210",
    status: "Pending",
    ticketType: "Paper",
  },
];

const AllTicketsTable = () => {
  const [searchParam, setSearchParam] = useState("");
  const searchRef = useRef(null);
  const { page, size, setPage, setSize } = useUrlPagination();

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/AllTicket/GetAll?BookingId=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">All Tickets List</h4>
          <TableSearchBar
            searchRef={searchRef}
            searchParam={searchParam}
            setSearchParam={setSearchParam}
            setPage={setPage}
          />
        </div>

        <div className="card-body">
          <CustomTable
            tableLoading={allTicketsLoading}
            columns={columns}
            data={dummyData}
          />

          <TablePagination
            size={size}
            page={page}
            setSize={setSize}
            setPage={setPage}
            totalPages={allTickets?.data?.totalPages}
          />
        </div>
      </div>
    </div>
  );
};

export default AllTicketsTable;
