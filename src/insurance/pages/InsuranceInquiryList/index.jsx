import { useQuery } from "@tanstack/react-query";
import React from "react";
import { useNavigate } from "react-router-dom";
import CustomTable from "../../../flight/components/Common/TableComponents/CustomTable";
import TablePagination from "../../../flight/components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../../flight/components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../flight/hooks/useUrlPagination";
import { dateFormatter } from "../../../utilities/dateFormatter";

const InsuranceInquiryList = () => {
  const { page, size } = useUrlPagination();
  const navigate = useNavigate();

  const tableColumns = [
    {
      field: "insuranceBookingId",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "customerName",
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
      field: "dateofInquiry",
    },
    {
      field: "requestId",
      headerName: "Request Code",
    },
    {
      field: "phone",
      headerName: "Contact Number",
    },
    {
      field: "destinationCountryName",
      headerName: "Destination Country",
    },
    {
      field: "journeyDate",
      renderCell: ({ value }) => dateFormatter(value, true),
    },
    {
      field: "returnDate",
      renderCell: ({ value }) => dateFormatter(value, true),
    },
    {
      field: "numberOfTravelers",
      headerName: "Traverlers Number",
      renderCell: ({ value }) => `${value} Person`,
    },
    {
      field: "customerType",
    },
    {
      field: "nextReminderDate",
      renderCell: ({ value }) => dateFormatter(value, true),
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

  //#region Inquiry List Queries
  const {
    data: { data: allInsuranceSupplier = {} } = {},
    isLoading: allInsuranceSupplierLoading,
  } = useQuery([
    `/GetInsuranceInquiryList?PageNumber=${page}&PageSize=${size}`,
  ]);
  //#endregion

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
            data={allInsuranceSupplier?.data}
            tableLoading={allInsuranceSupplierLoading}
          />

          <TablePagination
            totalPages={allInsuranceSupplier?.totalPages}
            totalRecords={allInsuranceSupplier?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryList;
