import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { AiFillEye } from 'react-icons/ai';
import { Link, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import AdvanceFilter from '../../Common/AdvanceFilter/AdvanceFilter';
import AdvanceFilterIcon from '../../Common/AdvanceFilter/AdvanceFilterIcon';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import { notifyError } from '../../SharedLayouts/Toaster';

const InvalidTickets = () => {
  const { page, size, searchParam } = useUrlPagination();
  const { pathname } = useLocation();
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState('');

  // get all tickets data
  const {
    data: allTickets,
    isLoading: allTicketsLoading,
    refetch
  } = useQuery(
    [
      `/api/InvalidTicket/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${advanceSearchQuery}`
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      }
    }
  );

  const { mutateAsync: bookingCancelMutation } = useFlightUpdate({
    endpoint: `/api/InvalidTicket/CancelInvalidBooking`,
    onSuccess: () => {
      refetch();
    }
  });

  const handleBookingCancel = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to cancel the booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9568FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      await bookingCancelMutation({
        BookingId: id
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'userId'
    },
    {
      field: 'bookingCode',
      headerName: 'Booking ID'
    },
    {
      field: 'platformType'
    },
    {
      field: 'supplierName'
    },
    {
      field: 'supplierPNR'
    },
    {
      field: 'airlinePNR'
    },
    {
      field: 'bookingDate',
      headerName: 'Booking date & time',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : null;
      }
    },
    {
      field: 'airline'
    },
    {
      field: 'route',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((route, idx) => {
          return (
            <p key={idx} className="m-0">
              {route}
            </p>
          );
        });
      }
    },
    {
      field: 'flightDate',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((date, idx) => {
          return (
            <p key={idx} className="m-0">
              {prettyDateTime(date, true)}
            </p>
          );
        });
      }
    },
    {
      field: 'pax',
      headerName: 'Pax',
      renderCell: ({ value }) => {
        return value?.split(',')?.map((p, i) => {
          return (
            <p key={i} className="m-0">
              {p}
            </p>
          );
        });
      }
    },
    {
      field: 'primaryTravelerName'
    },
    {
      field: 'primaryTravelerPhone'
    },
    {
      field: 'tripType'
    },
    {
      field: 'customerStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingRemarks'
    },
    {
      field: 'bookingStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'paymentStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'ticketStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'refundStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'reissueStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <Link
              to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
              title="View Details">
              <AiFillEye className="text-primary fs-3" />
            </Link>
            <button
              className="btn btn-danger shadow btn-xs p-0 sharp"
              title="Cancel"
              disabled={!row?.hasUpdateAction}
              onClick={() => handleBookingCancel(row?.id)}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu={'Invalid Tickets'} motherMenu={'Action Center'} />
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">Invalid Tickets</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText={'Enter booking id'} />
              <AdvanceFilterIcon
                show={show}
                handleShow={handleShow}
                handleClose={handleClose}
              />
            </div>
          </div>
          <div>
            <AdvanceFilter
              show={show}
              setAdvanceSearchQuery={setAdvanceSearchQuery}
              isBookingStatus={true}
            />
          </div>
          <div className="card-body custom-table table-container">
            <CustomTable
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
              columns={columns}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default InvalidTickets;
