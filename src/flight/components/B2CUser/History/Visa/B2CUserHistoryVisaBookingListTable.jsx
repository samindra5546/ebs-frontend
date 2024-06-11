import { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import TablePagination from '../../../Common/TableComponents/TablePagination';
import useTableColumn from '../../../../../shared/hooks/useTableColumn';
import { CustomTable } from '../../../../../shared/components/table/CustomTable';
import { B2CUserHistoryVisa } from './B2CUserHistoryVisa';
import { useVisaQuery } from '../../../../../visa/visa-api/visaQueryClient';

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

  // const { data: allBookings, isLoading: allBookingsLoading } = useGetQuery(
  //   ['userWiseVisaBooking'],
  //   `/visaBooking/userWiseBooking/${userId}`,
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
  //   {}
  // );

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

  const bookingDetailsAction = (row) => {
    return (
      <div className="d-flex gap-1 justify-content-center">
        <button
          className="btn btn-primary shadow btn-xs sharp me-1"
          title="View Details"
          onClick={() => {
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
      key: 'bookingId',
      header: () => <span>Booking ID</span>
    },
    {
      key: 'requestId',
      header: () => <span>Request ID</span>
    },
    {
      key: 'requestedDate',
      header: () => <span>Requested Date</span>
    },
    {
      key: 'contactDetails',
      header: () => <span>Contact Details</span>
    },
    {
      key: 'paymentDetails',
      header: () => <span>Payment Details</span>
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

      <B2CUserHistoryVisa
        show={!!bookingId}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </>
  );
}
