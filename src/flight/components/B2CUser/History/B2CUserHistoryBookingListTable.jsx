import { Fragment } from 'react';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import { useQuery } from '@tanstack/react-query';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter
} from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function B2CUserHistoryBookingListTable({
  handleOpenUserDetailsModal = () => {},
  onRefetchBooking = () => {}
}) {
  const { page, size, setPage } = useUrlPagination();

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'userId'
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
      field: 'issueDate',
      renderCell: ({ value }) => {
        return (
          <>
            {value && dateFormatter(value)} <br />
            {value && timeFormatter(value)}
          </>
        );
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
      field: 'ticketType',
      headerClasses: 'text-center'
    },
    {
      field: 'tripType'
    },
    {
      field: 'customerStatus',
      renderCell: ({ value }) => convertToTitleCase(value)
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
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="More User Info"
            onClick={handleOpenUserDetailsModal}>
            <i className="fas fa-eye"></i>
          </button>
        );
      }
    }
  ];

  const {
    data: { data: allBookings } = {},
    isLoading: allBookingsLoading,
    refetch: bookingRefetch
  } = useQuery([
    `/api/AllTicket/GetAll?PageNumber=${page}&PageSize=${size}&FilterTypeId=${1}`,
    'allTicket'
  ]);

  // const handleOnRefetchBooking = (bookingRefetch) => {
  onRefetchBooking(bookingRefetch);

  return (
    <Fragment>
      <CustomTable columns={tableColumns} data={allBookings?.data} />

      <TablePagination
        totalPages={allBookings?.totalPages}
        totalRecords={allBookings?.totalRecords}
      />
    </Fragment>
  );
}
