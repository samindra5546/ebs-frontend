import React from "react";
import CustomTable from "../../Common/TableComponents/CustomTable";
import { Link } from "react-router-dom";
import { AiFillEye } from "react-icons/ai";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import moment from "moment";

const ReissueRequestsTable = ({
  allReissueRequestsData,
  allReissueRequestsLoading,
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
      field: "issueDate",
      headerName: (
        <span>
          Issue <br /> date &<br />
          time
        </span>
      ),
      renderCell: ({ value }) => {
        return moment(value).format("DD MMM, YYYY - hh:mm a");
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
      renderCell: ({ value }) => {
        return moment(value).format("DD MMM, YYYY - hh:mm a");
      },
    },
    {
      field: "tripType",
      headerName: (
        <span>
          Trip <br />
          Type
        </span>
      ),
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
        data={allReissueRequestsData?.data}
        tableLoading={allReissueRequestsLoading}
      />
      {!!allReissueRequestsData?.totalRecords && (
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
            totalPages={allReissueRequestsData?.totalPages}
          />
        </div>
      )}
    </div>
  );
};

export default ReissueRequestsTable;
