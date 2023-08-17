import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../SharedLayouts/PageTitle";
import TableSearchBar from "../../Common/TableComponents/TableSearchBar";
import CustomTable from "../../Common/TableComponents/CustomTable";
import { Link } from "react-router-dom";
import { AiFillEye } from "react-icons/ai";

const data = [
  {
    id: 1,
    userId: "FT112",
    bookingId: "FT1234",
    supplierPNR: "HBD78D",
    airlinePNR: "HBD78",
    bookingDate: "20-12-2021",
    issueTime: "12:00",
    airline: "BS",
    route: "DAC-COX, COX-DAC",
    flightDate: "20-12-2021",
    tripType: "Round Trip",
    pax: "2 Adult, 1 Child",
    primaryTravelerName: "Mr. X",
    primaryTravelerPhone: "0227772772",
    status: "Issued",
    cancelledBy: "Tafsir",
    action: "View",
  },
  {
    id: 2,
    userId: "FT112",
    bookingId: "FT1234",
    supplierPNR: "HBD78D",
    airlinePNR: "HBD78",
    bookingDate: "20-12-2021",
    issueTime: "12:00",
    airline: "BS",
    route: "DAC-COX, COX-DAC",
    flightDate: "12-12-2021",
    tripType: "Round Trip",
    pax: "2 Adult,1 Child",
    primaryTravelerName: "Mr. X",
    primaryTravelerPhone: "0227772772",
    status: "Issued",
    cancelledBy: "Tafsir",
    action: "View",
  },
  {
    id: 3,
    userId: "FT112",
    bookingId: "FT1234",
    supplierPNR: "HBD78D",
    airlinePNR: "HBD78",
    bookingDate: "20-12-2021",
    issueTime: "12:00",
    airline: "BS",
    route: "DAC-COX ,COX-DAC",
    flightDate: "20-12-2021",
    tripType: "Round Trip",
    pax: "2 Adult, 1 Child",
    primaryTravelerName: "Mr. X",
    primaryTravelerPhone: "0227772772",
    status: "Issued",
    cancelledBy: "Tafsir",
    action: "View",
  },
];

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
    field: "bookingId",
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
    field: "bookingDate",
    headerName: (
      <span>
        Booking <br /> Date &
        <br /> Time
      </span>
    ),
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
    field: "cancelledBy",
    headerName: (
      <span>
        Cancelled <br /> By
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

const CancelledBookings = () => {
  const searchRef = useRef();
  const [searchParam, setSearchParam] = useState("");
  const [page, setPage] = useState(1);

  return (
    <Fragment>
      <PageTitle
        activeMenu={"Cancelled Bookings"}
        motherMenu={"Bookings And Tickets"}
      />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Cancelled Bookings</h4>
            <TableSearchBar
              searchRef={searchRef}
              searchParam={searchParam}
              setSearchParam={setSearchParam}
              setPage={setPage}
            />
          </div>
          <div className="card-body custom-table">
            <CustomTable data={data} columns={columns} />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CancelledBookings;
