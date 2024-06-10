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
import { useGetQuery } from '../../../../../shared/api/Mutations';
import useTableColumn from '../../../../../shared/hooks/useTableColumn';
import { CustomTable } from '../../../../../shared/components/table/CustomTable';
import { B2CUserHistoryVisa } from './B2CUserHistoryVisa';

const ServiceID = 5;

export default function B2CUserHistoryVisaBookingListTable() {
  const { id: userId } = useParams();
  console.log('🚀 ~ B2CUserHistoryVisaBookingListTable ~ userId:', userId);
  const [open, setOpen] = useState(false);
  const { page, size, setPage } = useUrlPagination();
  const [bookingId, setBookingId] = useState(null);
  console.log(
    '🚀 ~ B2CUserHistoryTourBookingListTable ~ bookingId:',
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
    '🚀 ~ B2CUserHistoryTourBookingListTable ~ previousBookingDetailsData:',
    previousBookingDetailsData
  );
  console.log(
    '🚀 ~ B2CUserHistoryTourBookingListTable ~ currentBookingDetailsData:',
    currentBookingDetailsData
  );
  const handleOpenUserDetailsModal = () => setOpen(true);
  const handleCloseUserDetailsModal = () => {
    setOpen(false);
    setBookingId(null);
  };

  const { data: allBookings, isLoading: allBookingsLoading } = useGetQuery(
    ['userWiseVisaBooking'],
    `/visaBooking/userWiseBooking/${userId}`,
    {
      enabled: !!userId
      // onSuccess: () => {
      //   setPreviousBookingDetailsData(() =>
      //     allBookings?.previousBookingDetails.map((data) => {
      //       return data;
      //     })
      //   );
      //   setCurrentBookingDetailsData(() =>
      //     allBookings?.currentBookingDetails.map((data) => {
      //       return data;
      //     })
      //   );
      // }
    },
    {}
  );

  useEffect(() => {
    if (allBookings) {
      setPreviousBookingDetailsData(
        allBookings?.previousBookingDetails?.map((data) => data)
      );
      setCurrentBookingDetailsData(
        allBookings?.currentBookingDetails?.map((data) => data)
      );
    }
  }, [allBookings]);
  console.log('data', allBookings);
  console.log('currentBookingDetails', allBookings?.currentBookingDetails);
  console.log('previousBookingDetails', allBookings?.previousBookingDetails);

  // const { data: { data: allBookings } = {}, isLoading: allBookingsLoading } =
  //   useQuery([
  //     `/api/CustomerReport/GetTicketBookingList?UserId=${userId}&IsCurrent=${isCurrent}&PageNumber=${page}&PageSize=${size}`
  //   ]);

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

  // const tableColumns = [
  //   {
  //     field: 'packageName',
  //     headerName: 'Package Name'
  //   },
  //   {
  //     field: 'country',
  //     headerName: 'Country'
  //   },
  //   {
  //     field: 'currency',
  //     headerName: 'Currency'
  //   },
  //   {
  //     field: 'requestId',
  //     headerName: 'Request ID'
  //   },
  //   {
  //     field: 'inquiryLocation',
  //     headerName: 'Inquiry Location'
  //   },
  //   {
  //     field: 'city',
  //     headerName: 'City'
  //   },
  //   {
  //     field: 'bookingNumber',
  //     headerName: 'Booking Number'
  //   },
  //   {
  //     field: 'travelMode',
  //     headerName: 'Travel Mode'
  //   },
  //   {
  //     field: 'bookingDate',
  //     headerName: 'Booking Date'
  //   },
  //   {
  //     field: 'tourPackageId',
  //     headerName: 'Tour Package ID'
  //   },
  //   {
  //     field: 'bookingStatus',
  //     headerName: 'Booking Status'
  //   },
  //   {
  //     field: 'cancellationRemarks',
  //     headerName: 'Cancellation Remarks'
  //   },
  //   {
  //     field: 'journeyStartDate',
  //     headerName: 'Journey Start Date'
  //   },
  //   {
  //     field: 'bookingId',
  //     headerName: 'Booking ID'
  //   },
  //   {
  //     field: 'bookingCancellationRemarks',
  //     headerName: 'Booking Cancellation Remarks'
  //   },
  //   {
  //     field: 'journeyFilterDate',
  //     headerName: 'Journey Filter Date'
  //   },
  //   {
  //     field: 'numberOfChild',
  //     headerName: 'Number of Child'
  //   },
  //   {
  //     field: 'contactNumber',
  //     headerName: 'Contact Number'
  //   },
  //   {
  //     field: 'requestedDate',
  //     headerName: 'Requested Date'
  //   },
  //   {
  //     field: 'contactName',
  //     headerName: 'Contact Name'
  //   },
  //   {
  //     field: 'paymentDue',
  //     headerName: 'Payment Due'
  //   },
  //   {
  //     field: 'numberOfAdult',
  //     headerName: 'Number of Adult'
  //   },
  //   {
  //     field: 'paymentReceived',
  //     headerName: 'Payment Received'
  //   },
  //   {
  //     field: 'numberOfInfant',
  //     headerName: 'Number of Infant'
  //   },
  //   {
  //     field: 'suitableFor',
  //     headerName: 'Suitable For'
  //   },
  //   {
  //     field: 'contactEmail',
  //     headerName: 'Contact Email'
  //   },
  //   {
  //     field: 'packageDuration',
  //     headerName: 'Package Duration'
  //   },
  //   {
  //     field: 'packageFare',
  //     headerName: 'Package Fare'
  //   },
  //   {
  //     field: 'journeyEndDate',
  //     headerName: 'Journey End Date'
  //   },
  //   {
  //     field: 'numberOfPeople',
  //     headerName: 'Number of People'
  //   },
  //   {
  //     field: 'action',
  //     headerName: 'Action',
  //     headerClasses: 'text-center sticky-col-right',
  //     bodyClasses: 'text-center sticky-col-right',
  //     renderCell: ({ row }) => {
  //       return (
  //         <button
  //           className="btn btn-primary shadow btn-xs sharp me-1"
  //           title="View Details"
  //           onClick={() => {
  //             handleOpenUserDetailsModal();
  //             setBookingId(row?.bookingId); // Assuming bookingId is the unique identifier
  //           }}>
  //           <i className="fas fa-eye"></i>
  //         </button>
  //       );
  //     }
  //   }
  // ];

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
              tableLoading={allBookingsLoading}
              // title="Visa Booking List"
            />

            <TablePagination
              totalPages={allBookings?.totalPages}
              totalRecords={allBookings?.totalRecords}
            />
          </Tab>
        ))}
      </Tabs>

      <B2CUserHistoryVisa
        show={open}
        handleClose={handleCloseUserDetailsModal}
        bookingId={bookingId}
      />
    </>
  );
}
