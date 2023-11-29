import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import BookingListFilters from '../../components/Reservation/Bookings/BookingListFilters';

const GroupFareBookings = () => {
  const { page, size } = useUrlPagination();
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  //#region Group Fare Booking Queries
  const {
    data: { data: allBookings = {} } = {},
    isLoading: allBookingsLoading
    // refetch: refetchAllBookings
  } = useQuery([
    `/api/InsuranceBooking/GetAll?PageNumber=${page}&PageSize=${size}`
  ]);

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL No',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'requestCode',
      headerName: 'Request Id'
    },
    {
      field: 'destinationCountryName',
      headerName: 'Country Name'
    },
    {
      field: 'journeyDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'returnDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      renderCell: ({ value }) => `${value} Person`
    },
    {
      field: 'supplierName'
    },
    {
      field: 'customerName'
    },
    {
      field: 'phone'
    },
    {
      field: 'netInvoiceAmount'
    },
    {
      field: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Invoices"
              onClick={() =>
                navigate(`/group-fare-bookings/invoices/${row?.id}`)
              }>
              <i className="fas fa-file-alt"></i>
            </button>
            <button
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() =>
                navigate(`/group-fare-booking-setup?requestId=${row?.id}`)
              }>
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp me-1"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
            <button
              className="btn btn-secondary shadow btn-xs sharp"
              title="Cancel">
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      }
    }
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
                <h4 className="card-title">Travel Group Fare Booking List</h4>
                <div className="d-flex gap-2 align-items-center">
                  <TableSearchBar placeholder="Enter Request ID" />
                  <button
                    className={`action-btn-rounded ${
                      show ? 'bg-danger' : 'bg-primary'
                    }`}
                    onClick={() => setShow((prev) => !prev)}>
                    <i
                      className={`fa ${
                        show ? 'fa-times' : 'fa-filter'
                      } text-white fs-5 d-block`}
                    />
                  </button>
                </div>
              </div>
              <div className={`collapsible ${show ? 'open' : ''}`}>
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
                totalPages={allBookings?.totalPages}
                totalRecords={allBookings?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupFareBookings;
