import {
  useTourPatch,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  BookingAction,
  DeclineAction,
  EditAction,
  MailAction,
  ResponseAction
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import TourPageTitle from '../common/TourPageTitle';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import cancelConfirmation from '../../tour-utils/swal/cancel-confirmation';
import BookingInvoiceModal from '../BookingDetails/BookingDetailsInvoiceContainer';
import { PACKAGE_BOOKING } from '../../constants/constants';

const BookedPackageListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(!!state);
  const [queryState, setQueryState] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');

  const handleRadioChange = () => {
    setHajjUmrahPackage((state) => !state);
  };

  useEffect(() => {
    setQueryState((state) => state + 1);
  }, [hajjUmrahPackage]);

  const {
    data: bookedPackages,
    isLoading: bookedPackagesLoading,
    refetch: bookedPackageRefetch
  } = useTourQuery(
    ['packageQueryManual', queryState],
    `/tourBookings?pageNumber=${1}&pageSize=${1000}&isHajjUmrahPackage=${hajjUmrahPackage}`
  );

  // decline mutate
  const {
    mutate: bookingPackageCancelMutate,
    isLoading: bookedPackageDeclineLoading
  } = useTourPut(`tourBookings/cancel`, {
    onSuccess: () => {
      Swal.fire(
        'Declined!',
        `Tour Package Inquiry has been declined.`,
        'success'
      );
      bookedPackageRefetch();
    }
  });
  const bookedPackageDeclineHandler = (bookedPackageId) => {
    if (bookedPackageId) {
      cancelConfirmation().then((result) => {
        if (result.isConfirmed) {
          const data = {
            id: bookedPackageId,
            cancellationRemarks: result?.value
          };
          bookingPackageCancelMutate(data);
        }
      });
    }
  };

  const handleClick = (id, email) => {
    setShowModal((state) => !state);
    setBookingId(id);
    setEmail(email);
  };

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return bookedPackageDeclineLoading ? (
      <Loader roleDeleteLoading />
    ) : (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  // inquiryId: row?.original?.inquiryId,
                  bookingId: row?.original?.id,
                  path: 'booked-package'
                }
              })
            }
          />
          <MailAction
            onCLick={() => handleClick(row?.original?.id, row?.original?.email)}
          />
          <DeclineAction
            onCLick={() => {
              bookedPackageDeclineHandler(row?.original.id);
            }}
          />
        </div>
      </>
    );
  };

  const BookedPackageColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('personalInfo', {
      header: () => <span>Personal Info</span>,

      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span className="class-for-name">{row.original.name}</span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('bookingDate', {
      header: () => <span>Date of Booking</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    }),
    columnHelper.accessor('bookingNumber', {
      header: () => <span>Booking ID</span>
    }),
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile Number</span>
    }),
    columnHelper.accessor('packageCode', {
      header: () => <span>Tour Code</span>
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('location', {
      header: () => <span>Location</span>
    }),
    //
    columnHelper.accessor('journeyDate', {
      header: () => <span>Date of Travel</span>,
      cell: (p) => (
        <>
          <div className="text-break">{dateFormatter(p.getValue())}</div>
        </>
      )
    }),

    columnHelper.accessor('customerTypes', {
      header: () => <span>Tour Duration</span>,
      cell: ({ row }) => {
        return (
          <div>
            <span>
              {row.original.packageMode === 'ACTIVITY_BASED' &&
                row.original.activityDuration + ' hr'}
            </span>
            <span>
              {row.original.packageMode === 'NIGHT_STAY' &&
                row.original.noOfNights +
                  ' nights, ' +
                  row.original.noOfDays +
                  ' days'}
            </span>
          </div>
        );
      }
    }),
    //
    columnHelper.accessor('packageSalesPrice', {
      header: () => <span>Package Price</span>
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid</span>
    }),
    columnHelper.accessor('totalDue', {
      header: () => <span>Due Amount</span>
    }),
    columnHelper.accessor('paymentStatus', {
      header: () => <span>Status</span>
    }),

    // columnHelper.accessor('tagDescription', {
    //   header: () => <span>Description</span>,
    //   cell: (p) => (
    //     <>
    //       <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //         {p.getValue()}
    //       </div>
    //     </>
    //   )
    // }),
    // cell: (row) => (
    //   <td>
    //     <span>{row.name}</span> <br />
    //     <span style={{ color: '#999999' }}>{row.email}</span>
    //   </td>
    // )
    // accessorFn: durationColumn

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    })
  ];

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={`Booked Package Inquiry`}
        motherMenu="Dashboard"
        pageContent={`Booked Package Inquiry`}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2">
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={false}
                  onChange={handleRadioChange}
                  defaultChecked={!state}
                  // checked={!hajjUmrahPackage}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="tour" className="ms-2 me-3">
                  <span style={{ fontSize: '18px' }}>Tour Package</span>
                </label>

                <input
                  id="hajj"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={true}
                  onChange={handleRadioChange}
                  defaultChecked={!!state}
                  // checked={hajjUmrahPackage}
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="hajj" className="ms-2">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <CustomTourTableClient
          columns={BookedPackageColumns}
          data={bookedPackages?.content}
          title="Booked Package List"
        />
      </div>

      {!!showModal && (
        <BookingInvoiceModal
          bookingId={bookingId}
          email={email}
          setShow={setShowModal}
          show={showModal}
        />
      )}
    </Fragment>
  );
};

export default BookedPackageListComponent;
