import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useUrlPagination from '../../../flight/hooks/useUrlPagination';
import { dateFormatter } from '../../../utilities/dateFormatter';
import useGroupFareUpdate from '../../hooks/useGroupFareUpdate';
import Swal from 'sweetalert2';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import FilterFormBuilder from '../../../flight/components/Common/FormComponents/FilterFormBuilder';

const GroupFareBookings = () => {
  const { page, size, searchParam } = useUrlPagination();
  const [show, setShow] = useState(false);
  const navigate = useNavigate();
  const [queryFilters, setQueryFilters] = useState('');

  //#region Group Fare Booking Queries
  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: inquiryResponseStatus = [] } = {} } = useQuery([
    '/api/Inquiry/DropdownForInquiryResponseStatus'
  ]);

  const searchFields = [
    {
      name: 'Name',
      label: 'Customer Name'
    },
    {
      name: 'DestinationCountryId',
      label: 'Destination Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'FromDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    },
    {
      name: 'ToDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    },
    {
      name: 'PaymentStatus',
      controller: SelectInputController,
      inputProps: {
        options: inquiryResponseStatus
      }
    }
  ];

  const {
    data: { data: allBookings = {} } = {},
    isLoading: allBookingsLoading,
    refetch: refetchAllBookings
  } = useQuery([
    `/api/Booking/GetAll?RequestCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
  ]);

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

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
      field: 'customerName'
    },
    {
      field: 'phone'
    },
    {
      field: 'email'
    },
    {
      field: 'tripTypeName',
      headerName: 'Travel Type'
    },
    {
      field: 'originCountryName',
      headerName: 'Origin Country'
    },
    {
      field: 'destinationCountryName',
      headerName: 'Destination Country'
    },
    {
      field: 'journeyDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'returnDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'numberOfTravelers',
      headerName: 'Traverlers Number',
      renderCell: ({ value }) => `${value} Person`
    },
    {
      field: 'cabinClassName',
      label: 'Cabin Class'
    },
    {
      field: 'supplierName'
    },
    {
      field: 'netInvoiceAmount',
      headerName: 'Total Service Amount'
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
              className="btn btn-info shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => navigate(`/group-fare-booking-setup/${row?.id}`)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Cancel"
              onClick={() => handleInquiryDecline(row?.id)}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  const { mutate: declineBookingMutation } = useGroupFareUpdate({
    endpoint: '/api/Booking/GroupFareBookingStatusUpdate',
    onSuccess: () => refetchAllBookings()
  });

  const handleInquiryDecline = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, Decline it!'
    });

    if (!isConfirmed) return;

    declineBookingMutation({
      id
    });
  };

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
                  <TableSearchBar placeholderText="Enter Request ID" />
                  <button
                    className={`action-btn-rounded ${
                      show ? 'bg-danger' : 'bg-primary'
                    }`}
                    onClick={toggleFilterMenu}>
                    <i
                      className={`fa ${
                        show ? 'fa-times' : 'fa-filter'
                      } text-white fs-5 d-block`}
                    />
                  </button>
                </div>
              </div>

              <FilterFormBuilder
                show={show}
                searchFields={searchFields}
                setQueryFilters={setQueryFilters}
              />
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

