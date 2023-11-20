import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import CustomTable from "../../../flight/components/Common/TableComponents/CustomTable";
import TablePagination from "../../../flight/components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../../flight/components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../flight/hooks/useUrlPagination";
import BookingListFilters from "../../components/Reservation/Bookings/BookingListFilters";

const dummyData = [
  {
    id: 1,
    requestId: "REQ001",
    countryName: "USA",
    journeyDate: "2023-11-10",
    returnDate: "2023-11-20",
    numberOfTravllers: 2,
    supplierName: "ABC Travel Agency",
    nameOfCustomer: "John Doe",
    contactInfo: "john.doe@example.com",
    totalInvoiceAmount: 1500,
  },
  {
    id: 2,
    requestId: "REQ002",
    countryName: "France",
    journeyDate: "2023-12-05",
    returnDate: "2023-12-15",
    numberOfTravllers: 1,
    supplierName: "XYZ Tours",
    nameOfCustomer: "Jane Smith",
    contactInfo: "jane.smith@example.com",
    totalInvoiceAmount: 1200,
  },
  {
    id: 3,
    requestId: "REQ003",
    countryName: "Japan",
    journeyDate: "2023-11-25",
    returnDate: "2023-12-05",
    numberOfTravllers: 3,
    supplierName: "Global Adventures",
    nameOfCustomer: "Bob Johnson",
    contactInfo: "bob.johnson@example.com",
    totalInvoiceAmount: 2500,
  },
  {
    id: 4,
    requestId: "REQ004",
    countryName: "Australia",
    journeyDate: "2023-12-01",
    returnDate: "2023-12-10",
    numberOfTravllers: 2,
    supplierName: "Sunshine Travel",
    nameOfCustomer: "Mary Brown",
    contactInfo: "mary.brown@example.com",
    totalInvoiceAmount: 1800,
  },
  {
    id: 5,
    requestId: "REQ005",
    countryName: "Spain",
    journeyDate: "2023-12-08",
    returnDate: "2023-12-18",
    numberOfTravllers: 4,
    supplierName: "Dream Destinations",
    nameOfCustomer: "Michael Davis",
    contactInfo: "michael.davis@example.com",
    totalInvoiceAmount: 3000,
  },
];

const InsuranceBookings = () => {
  const { page, size } = useUrlPagination();
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  //#region Insurance Booking Queries
  const {
    data: { data: allBookings = {} } = {},
    isLoading: allBookingsLoading,
    refetch: refetchAllBookings,
  } = useQuery([
    `/api/InsuranceInquiry/GetInsuranceBookingInquiryResponseList?PageNumber=${page}&PageSize=${size}`,
  ]);

  const tableColumns = [
    {
      field: "id",
      headerName: "SL No",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "requestId",
    },
    {
      field: "countryName",
    },
    {
      field: "journeyDate",
    },
    {
      field: "returnDate",
    },
    {
      field: "numberOfTravllers",
    },
    {
      field: "supplierName",
    },
    {
      field: "nameOfCustomer",
    },
    {
      field: "contactInfo",
    },
    {
      field: "totalInvoiceAmount",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Invoices"
              onClick={() =>
                navigate(`/insurance-bookings/invoices/${row?.id}`)
              }
            >
              <i className="fas fa-file-alt"></i>
            </button>
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit"
            >
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp me-1"
              title="Delete"
            >
              <i className="fas fa-trash"></i>
            </button>
            <button
              className="btn btn-secondary shadow btn-xs sharp"
              title="Cancel"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      },
    },
  ];
  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Booking List" motherMenu="Inquiry & Bookings" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-block">
              <div className="d-flex justify-content-between">
                <h4 className="card-title">Travel Insurance Booking List</h4>
                <div className="d-flex gap-2 align-items-center">
                  <TableSearchBar placeholder="Enter Request ID" />
                  <button
                    className={`action-btn-rounded ${
                      show ? "bg-danger" : "bg-primary"
                    }`}
                    onClick={() => setShow((prev) => !prev)}
                  >
                    <i
                      className={`fa ${
                        show ? "fa-times" : "fa-filter"
                      } text-white fs-5 d-block`}
                    />
                  </button>
                </div>
              </div>
              <div className={`collapsible ${show ? "open" : ""}`}>
                <hr />
                <BookingListFilters />
              </div>
            </div>

            <div className="card-body">
              <div className="table-container">
                <CustomTable
                  columns={tableColumns}
                  data={allBookings?.data ?? []}
                  tableLoading={allBookingsLoading}
                />
              </div>

              <TablePagination
              // totalPages={allOrganizations?.data?.totalPages}
              // totalRecords={allOrganizations?.data?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookings;
