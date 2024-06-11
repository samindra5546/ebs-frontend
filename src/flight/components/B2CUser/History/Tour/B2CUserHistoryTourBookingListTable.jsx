import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import { CustomTable } from '../../../../../shared/components/table/CustomTable';
import useTableColumn from '../../../../../shared/hooks/useTableColumn';
import { useTourQuery } from '../../../../../tour/tour-api/tourQueryClient';
import TablePagination from '../../../Common/TableComponents/TablePagination';
import { B2CUserHistoryTour } from './B2CUserHistoryTour';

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

  // const { data: allBookings, isLoading: allBookingsLoading } = useGetQuery(
  //   ['userWiseBooking'],
  //   `/tourBookings/userWiseBooking/${userId}`,
  //   {
  //     enabled: !!userId,
  //     onSuccess: (data) => {
  //       setPreviousBookingDetailsData(() => [
  //         ...(data?.previousBookingDetails || [])
  //       ]);
  //       setCurrentBookingDetailsData(() => [
  //         ...(data?.currentBookingDetails || [])
  //       ]);
  //     }
  //   },
  //   { isHajjUmrah: currentTabId === '6' }
  // );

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

  const bookingDetailsAction = (row) => {
    return (
      <div className="d-flex gap-1 justify-content-center">
        <button
          className="btn btn-primary shadow btn-xs sharp me-1"
          title="View Details"
          onClick={() => {
            console.log({ data: row?.original });
            // handleOpenUserDetailsModal();
            setBookingId(row?.original?.bookingId);
          }}>
          <i className="fas fa-eye"></i>
        </button>
      </div>
    );
  };

  const columnsData = [
    {
      key: 'packageName',
      header: () => <span>package Name</span>
    },
    {
      key: 'country',
      header: () => <span>Country</span>
    },
    {
      key: 'currency',
      header: () => <span>Currency</span>
    },
    {
      key: 'requestId',
      header: () => <span>Request ID</span>
    },
    {
      key: 'inquiryLocation',
      header: () => <span>Inquiry Location</span>
    },
    {
      key: 'city',
      header: () => <span>City</span>
    },
    {
      key: 'bookingNumber',
      header: () => <span>Booking Number</span>
    },
    {
      key: 'travelMode',
      header: () => <span>Travel Mode</span>
    },
    {
      key: 'bookingDate',
      header: () => <span>Booking Date</span>
    },
    {
      key: 'tourPackageId',
      header: () => <span>Tour Package ID</span>
    },
    {
      key: 'bookingStatus',
      header: () => <span>Booking Status</span>
    },
    {
      key: 'cancellationRemarks',
      header: () => <span>Cancellation Remarks</span>
    },
    {
      key: 'journeyStartDate',
      header: () => <span>Journey Start Date</span>
    },
    {
      key: 'bookingId',
      header: () => <span>Booking ID</span>
    },
    {
      key: 'bookingCancellationRemarks',
      header: () => <span>Booking Cancellation Remarks</span>
    },
    {
      key: 'numberOfChild',
      header: () => <span>Number of Child</span>
    },
    {
      key: 'contactNumber',
      header: () => <span>Contact Number</span>
    },
    {
      key: 'requestedDate',
      header: () => <span>Requested Date</span>
    },
    {
      key: 'contactName',
      header: () => <span>Contact Name</span>
    },
    {
      key: 'paymentDue',
      header: () => <span>Payment Due</span>
    },
    {
      key: 'numberOfAdult',
      header: () => <span>Number of Adult</span>
    },
    {
      key: 'paymentReceived',
      header: () => <span>Payment Received</span>
    },
    {
      key: 'numberOfInfant',
      header: () => <span>Number of Infant</span>
    },
    {
      key: 'suitableFor',
      header: () => <span>Suitable For</span>
    },
    {
      key: 'contactEmail',
      header: () => <span>Contact Email</span>
    },
    {
      key: 'packageDuration',
      header: () => <span>Contact Email</span>
    },
    {
      key: 'packageFare',
      header: () => <span>Package Fare</span>
    },
    {
      key: 'journeyEndDate',
      header: () => <span>Journey End Date</span>
    },
    {
      key: 'numberOfPeople',
      header: () => <span>Number of People</span>
    },
    {
      key: 'action',
      header: () => <span>Action</span>,
      cell: ({ row }) => bookingDetailsAction(row)
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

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
              columns={columnData}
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

