import React from "react";
import { useNavigate } from "react-router-dom";
import CustomTable from "../../../flight/components/Common/TableComponents/CustomTable";
import TablePagination from "../../../flight/components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../../flight/components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../flight/hooks/useUrlPagination";

const dummyInquiryList = [
  {
    id: 1,
    name: "John Doe",
    dateOfInquiry: "2023-11-08",
    requestCode: "ABC123",
    phone: "555-555-5555",
    email: "john.doe@example.com",
    destinationCountry: "USA",
    journeyDate: "2023-12-01",
    returnDate: "2023-12-10",
    travelerNumber: 2,
    customerType: "Regular",
    nextReminderDate: "2023-11-15",
    status: "Pending",
  },
  {
    id: 2,
    name: "Jane Smith",
    dateOfInquiry: "2023-11-09",
    requestCode: "DEF456",
    phone: "555-555-5555",
    email: "jane.smith@example.com",
    destinationCountry: "France",
    journeyDate: "2023-11-25",
    returnDate: "2023-12-05",
    travelerNumber: 1,
    customerType: "VIP",
    nextReminderDate: "2023-11-16",
    status: "Confirmed",
  },
  {
    id: 3,
    name: "James Brown",
    dateOfInquiry: "2023-11-10",
    requestCode: "GHI789",
    phone: "555-555-5555",
    email: "james.brown@example.com",
    destinationCountry: "Spain",
    journeyDate: "2023-11-20",
    returnDate: "2023-11-30",
    travelerNumber: 3,
    customerType: "Regular",
    nextReminderDate: "2023-11-17",
    status: "Cancelled",
  },
  {
    id: 4,
    name: "Emily Davis",
    dateOfInquiry: "2023-11-11",
    requestCode: "JKL012",
    phone: "555-555-5555",
    email: "emily.davis@example.com",
    destinationCountry: "Italy",
    journeyDate: "2023-11-27",
    returnDate: "2023-12-03",
    travelerNumber: 2,
    customerType: "Regular",
    nextReminderDate: "2023-11-18",
    status: "Confirmed",
  },
  {
    id: 5,
    name: "Michael Johnson",
    dateOfInquiry: "2023-11-12",
    requestCode: "MNO345",
    phone: "555-555-5555",
    email: "michael.johnson@example.com",
    destinationCountry: "Germany",
    journeyDate: "2023-12-05",
    returnDate: "2023-12-15",
    travelerNumber: 1,
    customerType: "VIP",
    nextReminderDate: "2023-11-19",
    status: "Pending",
  },
];

const InsuranceInquiryList = () => {
  const { page, size } = useUrlPagination();
  const navigate = useNavigate();

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "name",
      headerName: "Personal Info",
      renderCell: ({ value, row }) => (
        <>
          {value}
          {!!row?.email && (
            <>
              <br />
              <small>{row.email}</small>
            </>
          )}
        </>
      ),
    },
    {
      field: "dateOfInquiry",
    },
    {
      field: "requestCode",
    },
    {
      field: "phone",
      headerName: "Contact Number",
    },
    {
      field: "destinationCountry",
    },
    {
      field: "journeyDate",
    },
    {
      field: "returnDate",
    },
    {
      field: "travelerNumber",
      headerName: "Estimated Traverlers Number",
      renderCell: ({ value }) => `${value} Person`,
    },
    {
      field: "customerType",
    },
    {
      field: "nextReminderDate",
    },
    {
      field: "status",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ index }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Response"
              onClick={() => navigate(`/inquiry-list/response/${index}`)}
            >
              <i className="fas fa-reply"></i>
            </button>
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Booking"
            >
              <i className="fas fa-calendar-plus"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Decline"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageTitle activeMenu="Inquiry List" motherMenu="Inquiry & Bookings" />

      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Inquiry List</h4>
          <TableSearchBar />
        </div>

        <div className="card-body table-container">
          <CustomTable
            columns={tableColumns}
            data={dummyInquiryList}
            // tableLoading={allOrganizationsLoading}
          />

          <TablePagination
          // totalPages={allOrganizations?.data?.totalPages}
          // totalRecords={allOrganizations?.data?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryList;
