import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import { useTourQuery } from '../../../../../tour/tour-api/tourQueryClient';
import TablePagination from '../../../Common/TableComponents/TablePagination';
import { B2CUserHistoryTour } from './B2CUserHistoryTour';
import CustomTable from '../../../Common/TableComponents/CustomTable';
import { formatToLocaleString } from '../Visa/B2CUserHistoryVisaBookingListTable';

export default function B2CUserHistoryTourBookingListTable({ currentTabId }) {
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

  const { data: allBookings, isLoading: allBookingsLoading } = useTourQuery(
    ['history'],
    `/tourBookings/userWiseBooking/${userId}`,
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
    {
      isHajjUmrah: currentTabId === '6'
    }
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
      headerName: 'Inquiry ID',
      field: 'requestId'
    },
    {
      headerName: 'Inquiry Date',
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
      field: 'contactName'
    },
    {
      headerName: 'Email',
      field: 'contactEmail'
    },
    {
      headerName: 'Phone',
      field: 'contactNumber'
    },
    {
      headerName: 'Date of Travel',
      field: 'journeyStartDate'
    },
    {
      headerName: 'Package Name',
      field: 'packageName'
    },
    {
      headerName: 'Tour Code',
      field: 'tourCode'
    },
    {
      headerName: 'Location',
      field: 'inquiryLocation'
    },
    {
      headerName: 'Tour Duration',
      field: 'packageDuration'
    },
    {
      headerName: 'Package Price',
      field: 'packageFare',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.packageFare);
      }
    },
    {
      headerName: 'Total Paid',
      field: 'paymentReceived',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.paymentReceived);
      }
    },
    {
      headerName: 'Due Amount',
      field: 'paymentDue',
      renderCell: ({ row }) => {
        return formatToLocaleString(row?.paymentDue);
      }
    },
    {
      headerName: 'Status',
      field: 'bookingStatus'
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

      <B2CUserHistoryTour
        show={!!bookingId}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </>
  );
}
