import {
  useTourPatch,
  useTourPost,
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
import VisaInquiryCreateMailModal from '../../../visa/components/visa-inquiry/VisaInquiryCreateMailModal';
import MailConfig from '../common/mail-config.component';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { AdvanceSearchBookingComponent } from './AdvanceSearchBookingComponent';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';

const BookedPackageListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(!!state);
  const [showModal, setShowModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');
  const [searchedResult, setSearchedResult] = useState([]);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(false);
  const { page: page, size: size } = useTourUrlPagination();

  const [searchState, setSearchState] = useState({
    inquiryId: '',
    bookingNumber: '',
    name: '',
    mobile: '',
    package: '',
    location: '',
    bookingStatus: '',
    paymentStatus: ''
  });

  const { data: inquiryNumbers } = useTourQuery(
    [searchState?.inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    {},
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: null,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const bookingStatuses = [
    {
      value: 1,
      label: 'Requested'
    },
    {
      value: 2,
      label: 'Pending'
    },
    {
      value: 3,
      label: 'Confirmed'
    },
    {
      value: 4,
      label: 'Cancelled'
    }
  ];

  const paymentStatuses = [
    {
      value: 1,
      label: 'Unpaid'
    },
    {
      value: 2,
      label: 'Partially Paid'
    },
    {
      value: 3,
      label: 'Fully Paid'
    }
  ];

  const { data: bookingNumbers } = useTourQuery(
    [searchState?.bookingNumber, hajjUmrahPackage],
    `tourBookings/bookingNumber/dropDown`,
    {},
    { bookingNumber: searchState?.bookingNumber, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: locations } = useTourQuery(
    [searchState?.location, hajjUmrahPackage],
    `tourBookings/location/dropDown`,
    { select: (res) => res.map((item) => ({ label: item, value: item })) },
    { inquiryLocation: searchState?.location, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: names } = useTourQuery(
    [searchState?.name, hajjUmrahPackage],
    `tourBookings/customerName/dropDown`,
    { select: (res) => res.map((item) => ({ label: item, value: item })) },
    { customerName: searchState?.name, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: mobileNumbers } = useTourQuery(
    [searchState?.mobile, hajjUmrahPackage],
    `tourBookings/mobile/dropDown`,
    { select: (res) => res.map((item) => ({ label: item, value: item })) },
    {
      mobileNumber: searchState?.mobile,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: packageNames } = useTourQuery(
    [searchState?.package, hajjUmrahPackage],
    `tourPackages/packageNames/DropDown`,
    {},
    {
      packageName: searchState?.package,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      bookingNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      package: yup.array().of(yup.object()).optional().nullable(),
      bookingStatus: yup.array().of(yup.object()).optional().nullable(),
      paymentStatus: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return (
            value !== null &&
            value !== undefined &&
            Array.isArray(value) &&
            value.length !== 0
          );
        });
        if (isDateSelected && (!values.fromDate || !values.toDate)) {
          return schema.createError({
            path: 'date',
            message: 'Date must be selected when date type is specified'
          });
        } else if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: `'To Date' cannot be blank when 'From Date' is set`
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be blank when 'To Date' is set`
            });
          }
        } else if (values.fromDate && values.toDate) {
          let fromDate = new Date(values.fromDate);
          let toDate = new Date(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be larger than 'To Date'`
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: 'At least one field must be filled'
          });
        }
        return true;
      }
    });

  const advanceSearchDefault = {
    inquiryNumber: null,
    location: null,
    mobile: null,
    name: null,
    package: null,
    status: null,
    fromDate: null,
    toDate: null,
    bookingStatus: null,
    paymentStatus: null
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });

  const resetForm = () => {
    setIsDateSelected(false);
    reset(advanceSearchDefault);
    setSearchedResult([]);
    setIsSearchOn(false);
  };

  const { mutate } = useTourPost(
    `/tourBookings/search?page=${page}&size=${size}
    &isHajjUmrah=${hajjUmrahPackage}`,
    {
      onSuccess: (data) => {
        setIsModalOpen(false);
        setSearchedResult(data?.data?.content);
      }
    },
    {}
  );
  const onSubmit = (data) => {
    const searchParam = {};
    data?.bookingNumber
      ? (searchParam.bookingId = data?.bookingNumber?.map((item) => item?.id))
      : (searchParam.bookingId = null);
    data?.inquiryNumber
      ? (searchParam.inquiryId = data?.inquiryNumber?.map((item) => item?.id))
      : (searchParam.inquiryId = null);
    data?.location
      ? (searchParam.inquiryLocation = data?.location?.map(
          (item) => item?.value
        ))
      : (searchParam.inquiryLocation = null);
    data?.mobile
      ? (searchParam.mobileNumber = data?.mobile?.map((item) => item?.value))
      : (searchParam.mobileNumber = null);
    data?.name
      ? (searchParam.name = data?.name?.map((item) => item?.value))
      : (searchParam.name = null);
    data?.package
      ? (searchParam.packageId = data?.package?.map((item) => item?.id))
      : (searchParam.packageId = null);
    data?.bookingStatus
      ? (searchParam.bookingStatus = data?.bookingStatus?.map(
          (item) => item?.value
        ))
      : (searchParam.bookingStatus = null);
    data?.paymentStatus
      ? (searchParam.paymentStatus = data?.paymentStatus?.map(
          (item) => item?.value
        ))
      : (searchParam.paymentStatus = null);
    if (typeof data?.isBookingDate === 'boolean' && isDateSelected) {
      if (!data?.isBookingDate) {
        data?.fromDate
          ? (searchParam.startInquiryDate = new Date(
              data?.fromDate
            ).toISOString())
          : (searchParam.startInquiryDate = null);
        data?.toDate
          ? (searchParam.endInquiryDate = new Date(data?.toDate).toISOString())
          : (searchParam.endInquiryDate = null);
        searchParam.startBookingDate = null;
        searchParam.endBookingDate = null;
      } else {
        data?.fromDate
          ? (searchParam.startBookingDate = new Date(
              data?.fromDate
            ).toISOString())
          : (searchParam.startBookingDate = null);
        data?.toDate
          ? (searchParam.endBookingDate = new Date(data?.toDate).toISOString())
          : (searchParam.endBookingDate = null);
        searchParam.startInquiryDate = null;
        searchParam.endInquiryDate = null;
      }
    }
    mutate(searchParam);
    setIsSearchOn(true);
  };
  const [showCancellationMailModal, setShowCancellationMailModal] =
    useState(false);
  const [shouldGetCancellationEmail, setShouldGetCancellationEmail] =
    useState(false);

  const { data: mailData } = useTourQuery(
    ['tour-booking-cancellation-mail-data', bookingId],
    `/email/getEmailData?id=${bookingId}&area=BOOKING_CANCELLED`,
    {
      enabled: shouldGetCancellationEmail
    }
  );
  const { mutate: sendMailMutate } = useTourPost(`/email/sendmail`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(false);
    }
  });

  const {
    data: bookedPackages,
    isLoading: bookedPackagesLoading,
    refetch: bookedPackageRefetch
  } = useTourQuery(
    ['packageQueryManual', hajjUmrahPackage],
    `/tourBookings?pageNumber=${page}&pageSize=${size}&isHajjUmrahPackage=${hajjUmrahPackage}`
  );
  const handleRadioChange = () => {
    setHajjUmrahPackage((state) => !state);
    setIsSearchOn(false);
    setSearchedResult([]);
  };

  // decline mutate
  const {
    mutate: bookingPackageCancelMutate,
    isLoading: bookedPackageDeclineLoading
  } = useTourPut(`tourBookings/cancel`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(true);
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
          setShowCancellationMailModal(true);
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
                  inquiryId: row?.original?.inquiryId,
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
              setBookingId(row?.original?.id);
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
      accessorFn: (row) => `${row?.name} ${row?.email}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span
              className="class-for-name text-break"
              style={{ whiteSpace: 'pre-line' }}>
              {row.original.name}
            </span>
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
              <div className="mb-2 ">
                <div></div>
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={false}
                  onClick={handleRadioChange}
                  defaultChecked={!state}
                  style={{ height: '20px', width: '20px', cursor: 'pointer' }}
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
                  onClick={handleRadioChange}
                  defaultChecked={!!state}
                  style={{ height: '20px', width: '20px', cursor: 'pointer' }}
                />
                <label htmlFor="hajj" className="ms-2 ">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <div>
        <AdvanceSearchBookingComponent
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setSearchState={setSearchState}
          isHajj={hajjUmrahPackage}
          setIsDateSelected={setIsDateSelected}
          bookingDateSelected={bookingDateSelected}
          setBookingDateSelected={setBookingDateSelected}
          packageNames={packageNames}
          inquiryNumbers={inquiryNumbers}
          bookingNumbers={bookingNumbers}
          inquiryLocations={locations}
          customerNames={names}
          contactNumbers={mobileNumbers}
          bookingStatuses={bookingStatuses}
          paymentStatuses={paymentStatuses}
          control={control}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
        />
        {!bookedPackagesLoading && (
          <CustomTourTableClient
            columns={BookedPackageColumns}
            data={isSearchOn ? searchedResult : bookedPackages?.content}
            title="Booked Package List"
            serverPagination={true}
          />
        )}
      </div>

      {!!showModal && (
        <BookingInvoiceModal
          bookingId={bookingId}
          email={email}
          setShow={setShowModal}
          show={showModal}
        />
      )}

      {showCancellationMailModal && (
        <MailConfig
          mailData={mailData}
          showModal={showCancellationMailModal}
          // setShowModal={setShowCancellationMailModal}
          onSubmit={(formData) => sendMailMutate(formData)}
          onClose={() => {
            setShowCancellationMailModal(false);
            setShouldGetCancellationEmail(false);
          }}
        />
      )}
    </Fragment>
  );
};

export default BookedPackageListComponent;
