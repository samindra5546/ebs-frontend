import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import useUrlPagination from '../../../../../common/hooks/useUrlPagination';
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';
import TablePagination from '../../../Common/TableComponents/TablePagination';
import useTableColumn from '../../../../../shared/hooks/useTableColumn';
import { useGetQuery } from '../../../../../shared/api/Mutations';
import { B2CUserHistoryHajjUmrah } from './B2CUserHistoryHajjUmrah';
import { CustomTable } from '../../../../../shared/components/table/CustomTable';

const ServiceID = 6;

export default function B2CUserHistoryHajjUmrahBookingListTable({ email }) {
  console.log('🚀 ~ ServiceID:', ServiceID);
  console.log('🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ email:', email);
  const { id: userId } = useParams();
  console.log('🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ userId:', userId);
  const [open, setOpen] = useState(false);
  const { page, size, setPage } = useUrlPagination();
  const [bookingId, setBookingId] = useState(null);
  console.log(
    '🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ bookingId:',
    bookingId
  );
  const [isCurrent, setIsCurrent] = useState(true);
  const [previousBookingDetailsData, setPreviousBookingDetailsData] = useState(
    []
  );
  const [currentBookingDetailsData, setCurrentBookingDetailsData] = useState(
    []
  );
  console.log(
    '🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ previousBookingDetailsData:',
    previousBookingDetailsData
  );
  console.log(
    '🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ currentBookingDetailsData:',
    currentBookingDetailsData
  );
  const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => {
    setOpen(false);
    setBookingId(null);
  };

  const { data: allHajjUmrahBookings, isLoading: allHajjUmrahBookingsLoading } =
    useGetQuery(
      ['userWiseHajjUmrahBooking'],
      `/tourBookings/userWiseBooking/${userId}`,
      {
        enabled: !!userId
      },
      { isHajjUmrah: true }
    );
  console.log(
    '🚀 ~ B2CUserHistoryHajjUmrahBookingListTable ~ allHajjUmrahBookings:',
    allHajjUmrahBookings
  );

  useEffect(() => {
    if (allHajjUmrahBookings) {
      setPreviousBookingDetailsData(
        allHajjUmrahBookings?.previousBookingDetails?.map((data) => data)
      );
      setCurrentBookingDetailsData(
        allHajjUmrahBookings?.currentBookingDetails?.map((data) => data)
      );
    }
  }, [allHajjUmrahBookings]);
  console.log('data', allHajjUmrahBookings);
  console.log(
    'currentBookingDetails',
    allHajjUmrahBookings?.currentBookingDetails
  );
  console.log(
    'previousBookingDetails',
    allHajjUmrahBookings?.previousBookingDetails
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
    console.log('🚀 ~ bookingDetailsAction ~ row:', row);
    return (
      <div className="d-flex gap-1 justify-content-center">
        <button
          className="btn btn-primary shadow btn-xs sharp me-1"
          title="View Details"
          onClick={() => {
            handleOpenUserDetailsModal();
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
            key={`${ServiceID}-${bookingTab?.id}`}
            title={bookingTab?.title}
            eventKey={bookingTab?.id}>
            <CustomTable
              columns={columnData}
              data={
                isCurrent
                  ? currentBookingDetailsData
                  : previousBookingDetailsData
              }
              tableLoading={allHajjUmrahBookingsLoading}
              title="Tour Booking List"
            />

            <TablePagination
              totalPages={allHajjUmrahBookings?.totalPages}
              totalRecords={allHajjUmrahBookings?.totalRecords}
            />
          </Tab>
        ))}
      </Tabs>

      <B2CUserHistoryHajjUmrah
        show={open}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </>
  );
}
