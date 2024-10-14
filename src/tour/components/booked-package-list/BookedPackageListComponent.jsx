import { createColumnHelper } from '@tanstack/react-table';
import moment from 'moment';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, OverlayTrigger, Tab, Tabs, Tooltip } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import MailInvoiceContainer from '../../../shared/components/MailInvoiceContainer';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  CancelAction,
  EditAction,
  MailAction,
  TableCellLargeText,
  ViewAction
} from '../../../shared/components/table/CustomTableActions';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { formattedDate } from '../../../shared/utils/dateFormatter';
import { cancelConfirmation } from '../../../shared/utils/swal';
import { dateFormatter } from '../../../utilities/dateFormatter';
import {
  bookingStatuses,
  PACKAGE_BOOKING,
  paymentStatuses
} from '../../constants/constants';
import { actionableStatusMapping } from '../common/CommonTypes';
import CustomMailModal from '../common/CustomMailModal';
import { TableView } from './TableView';

const dateType = [
  {
    value: false,
    label: 'Inquiry Date'
  },
  {
    value: true,
    label: 'Booking Date'
  }
];

const BookedPackageListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [showPaymentHistoryTableModal, setShowPaymentHistoryTableModal] =
    useState(false);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(false);
  const [showMailModal, setShowMailModal] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [bookingNumber, setBookingNumber] = useState('');
  const [searchParam, setSearchParam] = useState({});
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(null);
  const [inquiryDateSelected, setInquiryDateSelected] = useState(null);
  const [searchState, setSearchState] = useState({
    inquiryId: '',
    bookingNumber: '',
    name: '',
    mobile: '',
    package: '',
    location: '',
    bookingStatus: '',
    paymentStatus: '',
    isBookingDate: ''
  });

  const {
    page: page,
    size: size,
    setPage,
    setSize,
    setPagination
  } = useUrlPagination();

  const advanceSearchSchema = yup
    .object({
      bookingNumber: yup.string().required('sfsdfsdf'),
      startDate: yup.string().nullable().optional(),
      endDate: yup.string().optional().nullable()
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
        if (isDateSelected && (!values.startDate || !values.endDate)) {
          return schema.createError({
            path: 'date',
            message: 'Date must be selected when date type is specified'
          });
        } else if (!isDateSelected && (values.startDate || values.endDate)) {
          return schema.createError({
            path: 'isBookingDate',
            message: 'Date Type must be selected when date is specified'
          });
        } else if (values.startDate && !values.endDate) {
          return schema.createError({
            path: 'endDate',
            message: `'To Date' cannot be blank when 'From Date' is set`
          });
        } else if (values.endDate && !values.startDate) {
          if (!values.startDate) {
            return schema.createError({
              path: 'startDate',
              message: `'From Date' cannot be blank when 'To Date' is set`
            });
          }
        } else if (values.startDate && values.endDate) {
          let startDate = formattedDate(values.startDate);
          let endDate = formattedDate(values.endDate);
          if (startDate > endDate) {
            return schema.createError({
              path: 'startDate',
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
    bookingNumber: null,
    bookingStatus: null,
    endBookingDate: null,
    endInquiryDate: null,
    isAllNull: true,
    inquiryNumber: null,
    inquiryLocation: null,
    mobileNumber: null,
    paymentStatus: null,
    startBookingDate: null,
    startInquiryDate: null,
    tourPackageName: null,
    userName: null
  };
  const defaultParam = {
    bookingNumber: null,
    bookingStatus: null,
    endBookingDate: null,
    endInquiryDate: null,
    isAllNull: true,
    inquiryNumber: null,
    inquiryLocation: null,
    mobileNumber: null,
    paymentStatus: null,
    startBookingDate: null,
    startInquiryDate: null,
    tourPackageName: null,
    userName: null
  };

  const {
    handleSubmit,
    control,
    reset,
    getValues,
    clearErrors,
    formState: { errors }
  } = useHookForm({
    schema: advanceSearchSchema,
    defaultValues: advanceSearchDefault
  });

  const {
    mutate,
    data: bookedPackages,
    isLoading: bookedPackagesLoading
  } = usePostMutation(
    `/tourBookings/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        const response = data?.data;
        if (response) {
          const { content, ...rest } = response;
          setPagination(rest);
        }
      }
    },
    {
      params: {
        isHajjUmrah: hajjUmrahPackage,
        page,
        size
      }
    }
  );

  const onSubmit = (data) => {
    const params = {};

    params.bookingNumber = data?.bookingNumber ?? null;
    params.inquiryNumber = data?.inquiryNumber ?? null;
    params.inquiryLocation = data?.inquiryLocation ?? null;
    params.mobileNumber = data?.mobileNumber ?? null;
    params.userName = data?.userName ?? null;
    params.tourPackageName = data?.tourPackageName ?? null;

    data?.bookingStatus && data?.bookingStatus?.length > 0
      ? (params.bookingStatus = data?.bookingStatus?.map((item) => item?.value))
      : (params.bookingStatus = null);
    data?.paymentStatus && data?.paymentStatus?.length > 0
      ? (params.paymentStatus = data?.paymentStatus?.map((item) => item?.value))
      : (params.paymentStatus = null);

    if (data?.isBookingDate == false) {
      params.isBookingDate = false;
    } else if (data?.isBookingDate == true) {
      params.isBookingDate = true;
    }
    if (isDateSelected) {
      if (inquiryDateSelected) {
        params.startInquiryDate = data?.startDate
          ? new Date(data.startDate).toISOString().split('T')[0]
          : null;

        params.endInquiryDate = data?.endDate
          ? new Date(data.endDate).toISOString().split('T')[0]
          : null;

        params.startBookingDate = null;
        params.endBookingDate = null;
      } else {
        params.startBookingDate = data?.startDate
          ? new Date(data.startDate).toISOString().split('T')[0]
          : null;
        params.endBookingDate = data?.endDate
          ? new Date(data.startDate).toISOString().split('T')[0]
          : null;
        params.startInquiryDate = null;
        params.endInquiryDate = null;
      }
    }
    // mutate(searchParam);
    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchBookingList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchBookingList();
  }, [page, size, isSearchOn, hajjUmrahPackage]);

  const [showCancellationMailModal, setShowCancellationMailModal] =
    useState(false);
  const [shouldGetCancellationEmail, setShouldGetCancellationEmail] =
    useState(false);

  const { data: mailData } = useGetQuery(
    ['tour-booking-cancellation-mail-data', bookingId],
    `/email/getEmailData?id=${bookingId}&area=BOOKING_CANCELLED`,
    {
      enabled: shouldGetCancellationEmail
    }
  );

  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    isDisableToaster: false,
    onSuccess: () => {
      setShouldGetCancellationEmail(false);
      setShowCancellationMailModal(false);
    }
  });

  // decline mutate
  const {
    mutate: bookingPackageCancelMutate,
    isLoading: bookedPackageDeclineLoading
  } = usePutMutation(`tourBookings/cancel`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(true);
      Swal.fire(
        'Cancelled!',
        hajjUmrahPackage
          ? 'Hajj Package Booking has been Cancelled '
          : 'Tour Package Booking has been cancelled',
        'success'
      );
      refetchBookingList();
    },
    isDisableToaster: true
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

  const handleClick = (id) => {
    setShowMailModal((state) => !state);
    setBookingId(id);
  };

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return bookedPackageDeclineLoading ? (
      <Loader roleDeleteLoading />
    ) : Object.keys(actionableStatusMapping)?.includes(
        row.original?.bookingStatus
      ) ? (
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
          <ViewAction
            onCLick={() => {
              setBookingNumber(row?.original?.bookingNumber);
              setShowPaymentHistoryTableModal(true);
            }}
            label="Payment History"
          />
          <MailAction onCLick={() => handleClick(row?.original?.id)} />
          <CancelAction
            onCLick={() => {
              setBookingId(row?.original?.id);
              bookedPackageDeclineHandler(row?.original.id);
            }}
          />
        </div>
      </>
    ) : null;
  };

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_booked_package_list_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

  useEffect(() => {
    const isHajjMood = localStorage.getItem(
      '__tour_booked_package_list_filter_by_hajj__'
    );
    setHajjUmrahPackage(!!JSON.parse(isHajjMood));
  }, []);

  const BookedPackageColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>,
      cell: (p) => (
        <div className="d-flex gap-2 justify-content-center align-items-center">
          <span>{p.getValue() || <p className="fw-bold">N/A</p>}</span>
        </div>
      )
    }),
    columnHelper.accessor('bookingNumber', {
      header: () => <span>Booking ID</span>
    }),
    columnHelper.accessor('personalInfo', {
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email} ${row?.mobileNumber}`,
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
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.mobileNumber}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('bookingDate', {
      header: () => <span>Inquiry/Booking Date</span>,
      accessorFn: (data) =>
        `${dateFormatter(data?.bookingDate)} ${dateFormatter(data?.dateOfInquiry)}`,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Inquiry Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original?.dateOfInquiry && (
                    <>
                      <i className="fa-regular fa-calendar text-secondary"></i>
                      <span>{dateFormatter(row.original.dateOfInquiry)}</span>
                    </>
                  )}
                </div>
              </OverlayTrigger>
            </div>
            <div className="mt-2">
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Booking Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original.bookingDate && (
                    <>
                      <i className="text-secondary fa-solid fa-calendar"></i>
                      <span>{dateFormatter(row.original.bookingDate)}</span>
                    </>
                  )}
                </div>
              </OverlayTrigger>
            </div>
          </div>
        );
      }
      //   (
      //   <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
      //     {p.getValue()}
      //   </div>
      // )
    }),
    columnHelper.accessor('journeyDate', {
      header: () => <span>Date of Travel</span>,
      accessorFn: (data) => dateFormatter(data?.journeyDate),
      cell: (p) => (
        <div className="d-flex gap-2 align-items-center">
          <i className="fa-solid text-warning fa-person-walking-luggage"></i>
          <span>{p.getValue()}</span>
        </div>
      )
    }),

    columnHelper.accessor('packageCode', {
      header: () => <span>Tour Code & Location</span>,
      accessorFn: (row) => `${row?.packageCode} ${row?.location}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex align-items-center gap-1">
            <span className="badge badge-dark light">
              {row.original.packageCode}
            </span>

            <div className="class-for-description">
              : {row.original.location}
            </div>
          </div>
        );
      }
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>,
      cell: (p) => {
        return <TableCellLargeText cellValue={p.getValue()} />;
      }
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
      header: () => <span>Package Price Details</span>,
      cell: ({ row }) => {
        return (
          <>
            <div className="d-flex justify-content-between mb-1">
              <span>Total Amount :</span>
              <span>&#2547; {row?.original?.packageSalesPrice}</span>
            </div>
            <div className="d-flex justify-content-between mb-1">
              <span>Paid :</span>{' '}
              <span>&#2547; {row?.original?.totalPaid}</span>
            </div>
            <div className="d-flex justify-content-between mb-0">
              <span>Due:</span> <span>&#2547; {row?.original?.totalDue}</span>
            </div>
          </>
        );
      }
    }),

    columnHelper.accessor('paymentStatus', {
      header: () => <span className="d-block text-center ">Status</span>,
      accessorFn: (row) =>
        `${row?.paymentStatus} ${row?.bookingStatus} ${row?.refundStatus}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Booking Status
                </Tooltip>
              }>
              <span
                className={`badge   badge-${row?.original.bookingStatus === 'Pending' ? 'info ' : row?.original.bookingStatus === 'Confirmed' ? 'success text-black' : 'primary '}`}>
                {row?.original.bookingStatus}
              </span>
            </OverlayTrigger>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Payment Status
                </Tooltip>
              }>
              <span
                // className="badge badge-secondary"
                className={`badge  badge-${row?.original.paymentStatus === 'Partial Payment' ? 'warning text-black' : row?.original.paymentStatus === 'Unpaid' ? 'danger' : 'success text-black'}`}>
                {row?.original.paymentStatus}
              </span>
            </OverlayTrigger>

            {row?.original.refundStatus === 'Refunded' && (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Refund Status
                  </Tooltip>
                }>
                <span className="badge  badge-dark">
                  {row?.original.refundStatus}
                </span>
              </OverlayTrigger>
            )}
          </div>
        );
      }
    }),
    // columnHelper.accessor('bookingStatus', {
    //   header: () => <span>Booking Status</span>
    // }),
    // columnHelper.accessor('refundStatus', {
    //   header: () => <span>Refund Status</span>
    // }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    })
  ];

  const advanceSearchFields = [
    {
      name: 'bookingNumber',
      label: 'Booking ID',
      type: 'input'
    },
    {
      name: 'inquiryNumber',
      label: 'Inquiry ID',
      type: 'input'
    },
    {
      name: 'userName',
      label: 'User Name',
      type: 'input'
    },
    {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'input'
    },
    {
      name: 'tourPackageName',
      label: 'Package Name',
      type: 'input'
    },
    {
      name: 'inquiryLocation',
      label: 'Inquiry Location',
      type: 'input'
    },

    {
      name: 'bookingStatus',
      label: 'Booking Status',
      options: bookingStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'paymentStatus',
      label: 'Payment Status',
      options: paymentStatuses,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'isBookingDate',
      label: 'Date Type',
      options: dateType,
      type: 'select',
      fieldProps: {
        handleChange: (event, handler, action) => {
          if (action?.action == 'clear') {
            handler('');
            setIsDateSelected(false);
          }
          handler(event);
          setIsDateSelected(!!event?.target?.value);
          if (event?.target?.value == 'false') {
            setInquiryDateSelected(true);
            setBookingDateSelected(false);
          } else {
            setInquiryDateSelected(false);
            setBookingDateSelected(true);
          }
        }
      }
    },
    {
      name: 'startDate',
      label: 'From Date',
      type: 'date'
    },
    {
      name: 'endDate',
      label: 'To Date',
      type: 'date'
    }
  ];

  useEffect(() => {
    state && handleHajjUmrahMode(state.isHajj);
  }, []);

  return (
    <Fragment>
      <PageTitle activeMenu={`Booked Package List`} motherMenu="Dashboard" />

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Tour Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      <div>
        <CustomTable
          isLoading={bookedPackagesLoading}
          columns={BookedPackageColumns}
          serverPagination
          fieldArray={advanceSearchFields}
          onSearch={onSubmit}
          data={bookedPackages?.data?.content}
          title="Booked Package List"
        />
      </div>

      {!!showMailModal && (
        <MailInvoiceContainer
          bookingId={bookingId}
          notificationArea="TOUR_BOOKING"
          module="tour"
          show={showMailModal}
          setShow={setShowMailModal}
        />
      )}

      {showCancellationMailModal && (
        <CustomMailModal
          mailData={mailData}
          showModal={showCancellationMailModal}
          onSubmit={(formData) => sendMailMutate(formData)}
          onClose={() => {
            setShowCancellationMailModal(false);
            setShouldGetCancellationEmail(false);
          }}
        />
      )}

      {showPaymentHistoryTableModal && (
        <CustomModal
          title=""
          showModal={showPaymentHistoryTableModal}
          onClose={() => {
            setShowPaymentHistoryTableModal(false);
          }}>
          <TableView bookingNumber={bookingNumber} />
        </CustomModal>
      )}
    </Fragment>
  );
};

export default BookedPackageListComponent;
