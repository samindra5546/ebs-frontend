import React from "react";
import { Link } from "react-router-dom";
import { AiFillEye } from "react-icons/ai";
import CustomTable from "../../Common/TableComponents/CustomTable";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const ExpiredBookingsTable = ({
  allExpiredBookingData,
  allExpiredBookingLoading,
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
      field: "supplierPNR",
      headerName: (
        <span>
          Supplier <br />
          PNR
        </span>
      ),
    },
    {
      field: "airlinePNR",
      headerName: (
        <span>
          Airline <br />
          PNR
        </span>
      ),
    },
    {
      field: "bookingDate",
      headerName: (
        <span>
          Booking <br /> date &<br />
          time
        </span>
      ),
      renderCell: ({ value }) => {
        return new Date(value).toLocaleString();
      },
    },
    {
      field: "airline",
      headerName: "Airline",
    },
    {
      field: "route",
      headerName: "Route",
    },
    {
      field: "flightDate",
      headerName: "Flight Date",
    },

    {
      field: "pax",
      headerName: "Pax",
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
      field: "tripType",
      headerName: "Trip Type",
    },

    {
      field: "actions",
      headerName: "Action",
      headerClasses: "text-center",
      bodyClasses: "text-center",
      renderCell: ({ value }) => (
        <Link to={"/invoice-registry"} title="View Details">
          <AiFillEye className="text-primary fs-3" />
        </Link>
      ),
    },
  ];
  return (
    <div>
      <CustomTable
        columns={columns}
        data={allExpiredBookingData?.data}
        tableLoading={allExpiredBookingLoading}
      />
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

export default ExpiredBookingsTable;
