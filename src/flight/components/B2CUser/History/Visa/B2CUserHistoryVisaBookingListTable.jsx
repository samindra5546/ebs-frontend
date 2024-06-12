import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import TablePagination from '../../../Common/TableComponents/TablePagination';
import { B2CUserHistoryVisa } from './B2CUserHistoryVisa';
import { useVisaQuery } from '../../../../../visa/visa-api/visaQueryClient';
import CustomTable from '../../../Common/TableComponents/CustomTable';

export const formatToLocaleString = (amount) => {
  return (amount ?? 0).toLocaleString('en-IN');
};

export default function B2CUserHistoryVisaBookingListTable({ currentTabId }) {
  const { id: userId } = useParams();
  // const [open, setOpen] = useState(false);
  const { page, size, setPage } = useUrlPagination();
  const [bookingId, setBookingId] = useState(null);
  const [isCurrent, setIsCurrent] = useState(true);
  const [previousBookingDetailsData, setPreviousBookingDetailsData] = useState(
    []
  );
  const [currentBookingDetailsData, setCurrentBookingDetailsData] = useState(
    []
  );

  // const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => {
    // setOpen(false);
    setBookingId(null);
  };

  const { data: allBookings, isLoading: allBookingsLoading } = useVisaQuery(
    ['visaHistory'],
    `/visaBooking/userWiseBooking/${userId}`,
    {
      enabled: !!userId,
      onSuccess: (data) => {
        setPreviousBookingDetailsData(() => [
          ...(data?.previousBookingDetails || [])
        ]);
        setCurrentBookingDetailsData(() => [
          ...(data?.currentBookingDetails || [])
        ]);
      }
    },
    {}
  );

  const bookingTabs = [
    {
      id: 1,
      title: 'Current Booking'
    },
    {
      id: 2,
      title: 'Previous Booking'
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      headerName: 'Request ID',
      field: 'requestId'
    },
    {
      headerName: 'Request Date',
      field: 'requestedDate'
    },
    {
      headerName: 'Booking ID',
      field: 'bookingId'
    },
    {
      headerName: 'Booking Date',
      field: 'bookingDate'
    },
    {
      headerName: 'Name',
      field: 'contactDetails.name',
      renderCell: ({ row }) => row?.contactDetails?.name
    },
    {
      headerName: 'Email',
      field: 'contactDetails.email',
      renderCell: ({ row }) => row?.contactDetails?.email
    },
    {
      headerName: 'Phone',
      field: 'contactDetails.number',
      renderCell: ({ row }) => row?.contactDetails?.number
    },
    {
      headerName: 'Country Name',
      field: 'bookingDetails.country',
      renderCell: ({ row }) => row?.bookingDetails?.country
    },
    {
      headerName: 'Supplier Name',
      field: 'supplierName'
    },
    {
      headerName: 'Departure Date',
      field: 'departureDate'
    },
    {
      headerName: 'Number of Travelers',
      field: 'numberOfTravelers'
    },
    {
      headerName: 'Visa Type',
      field: 'bookingDetails.visaType',
      renderCell: ({ row }) => row?.bookingDetails?.visaType
    },
    {
      headerName: 'Visa Mode',
      field: 'bookingDetails.visaMode',
      renderCell: ({ row }) => row?.bookingDetails?.visaMode
    },
    {
      headerName: 'Visa Entry Type',
      field: 'bookingDetails.visaEntryType',
      renderCell: ({ row }) => row?.bookingDetails?.visaEntryType
    },
    {
      headerName: 'Total Service Cost',
      field: 'paymentDetails.serviceFare',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.paymentDetails?.serviceFare);
      }
    },
    {
      headerName: 'Total Paid',
      field: 'paymentDetails.paymentReceived',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.paymentDetails?.paymentReceived);
      }
    },
    {
      headerName: 'Due Amount',
      field: 'paymentDetails.paymentDue',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.paymentDetails?.paymentDue);
      }
    },
    {
      headerName: 'Status',
      field: 'bookingDetails.visaStatus',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.bookingDetails?.visaStatus);
      }
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="View Details"
            onClick={() => {
              // handleOpenUserDetailsModal();
              setBookingId(row?.bookingId);
            }}>
            <i className="fas fa-eye"></i>
          </button>
        );
      }
    }
  ];

  return (
    <>
      <Tabs
        defaultActiveKey={1}
        id="servicewise-booking-tab"
        className="border-0"
        onSelect={(param) => {
          setPage(1);
          setIsCurrent(param === '1' ? true : false);
        }}>
        {bookingTabs?.map((bookingTab) => (
          <Tab
            key={`${currentTabId}-${bookingTab?.id}`}
            title={bookingTab?.title}
            eventKey={bookingTab?.id}>
            <CustomTable
              columns={tableColumns}
              data={
                isCurrent
                  ? currentBookingDetailsData
                  : previousBookingDetailsData
              }
              tableLoading={allBookingsLoading}
            />

            <TablePagination
              totalPages={allBookings?.totalPages}
              totalRecords={allBookings?.totalRecords}
            />
          </Tab>
        ))}
      </Tabs>

      <B2CUserHistoryVisa
        show={!!bookingId}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </>
  );
}
