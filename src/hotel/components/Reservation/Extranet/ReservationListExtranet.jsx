import React, { Fragment, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../../shared/components/Pagetitle';
import { CustomTable } from '../../../../shared/components/table/CustomTable';

import {
  DownloadAction,
  EditAction,
  PurchaseAction,
  TableCellLargeText,
  ViewAction
} from '../../../../shared/components/table/CustomTableActions';

import useTableColumn from '../../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../../shared/hooks/useUrlPagination';
import { dateFormatterWithShortMonth } from '../../../../shared/utils/dateFormatter';
import { CancelActionComponent } from './CancelActionComponent';
import { EmailActionComponent } from './EmailActionComponent';

import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../../../shared/api/Mutations';

//import { yupResolver } from '@hookform/resolvers/yup';
//import { validationSchema } from './ReservationValidation';
import { formatDateOnly } from '../../../../utilities/dateFormatter';
import { formatAdultCount } from '../../../../utilities/formatAdultCount';
import { formatChildCount } from '../../../../utilities/formatChildCount';
import { ReservationModal } from './ReservationModal';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { HotelBookingDetailsModal } from './HotelBookingDetailsModal';
import { formatAmount } from '../../../../shared/utils/numberFormat';
import { PurchaseModal } from './PurchaseModal';
// Map each booking status to a specific color class
const BOOKING_STATUS_COLOR = {
  Paid: 'badge rounded-pill bg-success',
  Unpaid: 'badge rounded-pill bg-warning',
  Failed: 'badge rounded-pill bg-secondary',
  Cancelled: 'badge rounded-pill bg-danger',
  'Cancel Requested': 'badge rounded-pill bg-info',
  Refunded: 'badge rounded-pill bg-primary'
};

const BookingStatus = Object.freeze({
  UNPAID: 'Unpaid',
  PAID: 'Paid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
  CANCEL_REQUESTED: 'Cancel Requested',
  REFUNDED: 'Refunded'
});

const ReservationListAdmin = () => {
  const [bookingData, setBookingData] = useState(null);
  const [editDataId, setEditDataId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const { page, size, setPagination } = useUrlPagination();
  const { state } = useLocation();
  const [searchCriteria, setSearchCriteria] = useState(null);

  const [isDateSelected, setIsDateSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(null);
  const [inquiryDateSelected, setInquiryDateSelected] = useState(null);
  const [SearchValues, setSearchValues] = useState(null);
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  /*const {
    handleSubmit: handleSearchSubmit,
    control: searchControl,
    reset,
    setValue
  } = useHookForm({
    defaultValues: SearchValues,
    resolver: yupResolver(validationSchema)
  });*/

  // Mutations
  const {
    mutate: bookingInvoiceMutate,
    isLoading: bookingInvoiceMutateLoading
  } = usePostFileMutation(`/bookings/invoice`, {});

  // Download invoice handler
  const handleDownloadInvoice = (bookingId) => {
    if (!bookingId) return null;

    bookingInvoiceMutate({
      bookingId: bookingId
    });
  };

  const { data: bookingDetailsData, isFetching: isBookingDetailsDataFetching } =
    useGetQuery(
      ['bookingDetailsData', selectedBookingId],
      `/bookings/${selectedBookingId}`,
      {
        enabled: !!selectedBookingId
      }
    );

  const bookingListAction = (row) => {
    const { bookingStatus } = row.original;

    return (
      <div className="d-flex gap-1 justify-content-start">
        <ViewAction
          onCLick={() => setSelectedBookingId(row.original.id)}
          disabled={isBookingDetailsDataFetching}
        />

        {bookingStatus && bookingStatus === BookingStatus.PAID && (
          <DownloadAction
            label="Download invoice"
            onCLick={() => handleDownloadInvoice(row.original.id)}
            disabled={bookingInvoiceMutateLoading}
          />
        )}

        <EditAction onCLick={() => EditRoomRate(row.original)} />

        <PurchaseAction onCLick={() => EditPurchaseAmount(row.original)} />

        {bookingStatus === BookingStatus.CANCEL_REQUESTED && (
          <CancelActionComponent data={row.original} />
        )}

        {bookingStatus && bookingStatus === BookingStatus.PAID && (
          <EmailActionComponent data={row.original} />
        )}
      </div>
    );
  };

  const { mutate: SearchMutation, isLoading: searchLoading } = usePostMutation(
    `/bookings/search?pageNumber=${page}&pageSize=${size}`,
    {
      onSuccess: (res) => {
        const { content, ...rest } = res.data;
        setBookingData(content);
        setPagination(rest);
      },
      isDisableToaster: true
    }
  );

  const fetchSearchResults = () => {
    if (searchCriteria) {
      SearchMutation(searchCriteria);
    } else {
      SearchMutation(SearchValues);
    }
  };

  useEffect(() => {
    if (page && size && SearchValues != null) {
      fetchSearchResults();
    }
  }, [page, size, searchCriteria, SearchValues]);

  useEffect(() => {
    setSearchValues({
      bookingNumber: null,
      customerName: null,
      customerPhone: null,
      propertyName: null,
      bookingStatus: [],
      fromDate: null,
      toDate: null,
      dateType: null
    });
  }, []);

  const { data: bookingStatusDropdown } = useGetQuery(
    ['bookingStatusDropdown'],
    '/bookings/statuses',
    {
      enabled: SearchValues == null,
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    }
  );

  const columnsData = [
    {
      key: 'reservation',
      header: () => <span>Reservation</span>,
      cell: (props) => {
        const {
          bookingDate = null,
          bookingNumber = null,
          hotelReference = null
        } = props.row.original;

        return (
          <div>
            {bookingDate && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip placement="top">Reservation Date</Tooltip>}>
                <time className="lh-base" dateTime={bookingDate}>
                  {dateFormatterWithShortMonth(bookingDate)}
                </time>
              </OverlayTrigger>
            )}

            {bookingNumber && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip placement="top">Reservation Number</Tooltip>}>
                <p className="m-0 lh-base">{bookingNumber}</p>
              </OverlayTrigger>
            )}

            {hotelReference && (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top">
                    Hotel Reference: {hotelReference}
                  </Tooltip>
                }>
                <p className="m-0 lh-base text-muted hotel-reference">
                  {hotelReference}
                </p>
              </OverlayTrigger>
            )}
          </div>
        );
      }
    },
    {
      key: 'customerInfo',
      header: () => <span>Customer Info</span>,
      cell: (props) => {
        const {
          customerName = null,
          customerContact = null,
          customerEmail = null
        } = props.row.original;

        return (
          <div>
            {customerName && <p className="m-0 lh-base">{customerName}</p>}

            {customerContact && (
              <p className="m-0 lh-base">
                <a
                  href={`tel:${customerContact}`}
                  className="m-0 lh-base text-muted fs-12 d-inline-flex">
                  {customerContact}
                </a>
              </p>
            )}

            {customerEmail && (
              <p className="m-0 lh-base">
                <a
                  href={`mailto:${customerEmail}`}
                  className="m-0 lh-base text-muted fs-12 d-inline-flex">
                  {customerEmail}
                </a>
              </p>
            )}
          </div>
        );
      }
    },
    {
      key: 'checkInDate',
      header: () => <span>Check in date</span>,
      cell: (props) => {
        const date = dateFormatterWithShortMonth(props.getValue());

        return <span>{date}</span>;
      }
    },
    {
      key: 'checkOutDate',
      header: () => <span>Check out date</span>,
      cell: (props) => {
        const date = dateFormatterWithShortMonth(props.getValue());

        return <span>{date}</span>;
      }
    },
    {
      key: 'noOfNights',
      header: () => <span>No. of night</span>,
      cell: (props) => {
        return <span>{props.getValue()}</span>;
      }
    },

    {
      key: 'propertyInfo',
      header: () => <span>Property Info</span>,
      cell: (props) => {
        const { propertyName = null } = props.row.original;

        return <TableCellLargeText cellValue={propertyName} />;
      }
    },
    {
      key: 'roomName',
      header: () => <span>Room Info</span>,
      cell: (props) => {
        return <TableCellLargeText cellValue={props.getValue()} />;
      }
    },
    {
      key: 'noOfGuest',
      header: () => <span>No. of Guest</span>,
      cell: (props) => {
        const { noOfAdult = null, noOfChild = null } = props.row.original;

        return (
          <TableCellLargeText
            cellValue={
              <>
                {noOfAdult && <>{formatAdultCount(noOfAdult)}</>}

                <br />

                {noOfChild !== 0 && formatChildCount(noOfChild)}
              </>
            }
          />
        );
      }
    },
    {
      key: 'bookingStatus',
      header: () => <span>Status</span>,
      cell: (props) => {
        const bookingStatus = props.getValue();
        const badgeClass = BOOKING_STATUS_COLOR[bookingStatus];

        return <span className={badgeClass}>{bookingStatus}</span>;
      }
    },
    {
      key: 'totalPaid',
      header: () => <span>Paid Amount</span>,
      cell: (props) => {
        const amount = props.getValue();

        return (
          <p className="text-end m-0 lh-base">
            {amount ? formatAmount(props.getValue()) : 'N/A'}
          </p>
        );
      }
    },
    {
      key: 'paymentMethod',
      header: () => <span>Payment Method</span>,
      cell: (props) => {
        return (
          <p className="text-center m-0 lh-base">{props.getValue() || 'N/A'}</p>
        );
      }
    },
    {
      key: 'gatewayChannelName',
      header: () => (
        <p className="text-center m-0 lh-base">
          Gateway <br />
          Channel
        </p>
      ),
      cell: (props) => {
        return (
          <p className="text-center m-0 lh-base">{props.getValue() || 'N/A'}</p>
        );
      }
    },
    {
      key: 'paymentGatewayTrackingId',
      header: () => (
        <span>
          Gateway <br />
          Tracking ID
        </span>
      ),
      cell: (props) => {
        return <span>{props.getValue() ?? 'N/A'}</span>;
      }
    },
    {
      key: 'refundAmount',
      header: () => <span>Refund Amount</span>,
      cell: (props) => {
        return (
          <p className="m-0 lh-base text-end">
            {formatAmount(props.getValue()) ?? 'N/A'}
          </p>
        );
      }
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => bookingListAction(row)
    }
  ];

  const onSubmitSearch = (formDataSearch) => {
    const {
      bookingNumber,
      customerName,
      customerPhone,
      propertyName,
      bookingStatus,
      fromDate,
      toDate,
      dateType
    } = formDataSearch || {};

    const newSearchCriteria = {
      bookingNumber: bookingNumber,
      customerName: customerName,
      customerPhone: customerPhone,
      propertyName: propertyName,
      bookingStatus: bookingStatus
        ? bookingStatus.map((item) => item?.value)
        : [],
      dateType: dateType ? parseInt(dateType) : null,
      fromDate: formatDateOnly(fromDate),
      toDate:
        toDate === null ? formatDateOnly(fromDate) : formatDateOnly(toDate)
    };

    setSearchCriteria(newSearchCriteria);
    setPagination({ pageNumber: 1, pageSize: size });
  };

  const EditRoomRate = (data) => {
    if (data) {
      setEditData(data);
      setEditDataId(data?.id);
    }
    setShowModal(true);
  };

  const EditPurchaseAmount = (data) => {
    if (data) {
      setEditData(data);
      setEditDataId(data?.id);
    }
    setShowPurchaseModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handlePurchaseCloseModal = () => {
    setShowPurchaseModal(false);
  };

  const { columnData } = useTableColumn({ columnsData });

  function onSubmit(values) {
    onSubmitSearch(values);
    //  handleSearchSubmit(onSubmitSearch)
  }

  const advanceSearchFields = [
    {
      name: 'bookingNumber',
      placeholder: 'Enter Reservation Number',
      type: 'input',
      label: 'Reservation Number'
    },
    {
      name: 'bookingStatus',
      label: 'Reservation Status',
      placeholder: 'Select Reservation Status',
      options: bookingStatusDropdown,
      type: 'select',
      fieldProps: {
        isMultiSelect: true
      }
    },
    {
      name: 'customerName',
      placeholder: 'Enter Customer Name',
      type: 'input',
      label: 'Customer Name'
    },
    {
      name: 'customerPhone',
      placeholder: 'Enter Customer Contact No',
      type: 'input',
      label: 'Customer Contact No'
    },
    {
      name: 'propertyName',
      placeholder: 'Enter Property Name',
      type: 'input',
      label: 'Property Name'
    },
    {
      name: 'dateType',
      label: 'Date Type',
      options: [
        { label: 'Reservation date', value: 1 },
        { label: 'Check In', value: 2 },
        { label: 'Check Out', value: 3 }
      ],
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
      name: 'fromDate',
      label: 'From Date',
      type: 'date',
      fieldProps: {
        disabled: !isDateSelected
      }
    },
    {
      name: 'toDate',
      label: 'To Date',
      type: 'date',
      fieldProps: {
        disabled: !isDateSelected
      }
    }
  ];

  function handleCloseBookingDetailsModal() {
    setSelectedBookingId(null);
  }

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Reservation List'}
        motherMenu="Hotel Service"
        pageContent={'Reservation List : Reservation'}
      />
      <CustomTable
        serverPagination
        fieldArray={advanceSearchFields}
        isLoading={searchLoading}
        onSearch={onSubmit}
        columns={columnData}
        data={bookingData || []}
        title="Reservation List"
      />
      {showModal && (
        <ReservationModal
          showModal={showModal}
          handleCloseModal={handleCloseModal}
          editData={editData}
          setShowModal={setShowModal}
          editDataId={editDataId}
          setEditDataId={setEditDataId}
          fetchSearchResults={fetchSearchResults}
        />
      )}
      {showPurchaseModal && (
        <PurchaseModal
          showModal={showPurchaseModal}
          handleCloseModal={handlePurchaseCloseModal}
          editData={editData}
          setShowModal={setShowPurchaseModal}
          editDataId={editDataId}
          setEditDataId={setEditDataId}
          fetchSearchResults={fetchSearchResults}
        />
      )}
      {!!selectedBookingId && bookingDetailsData && (
        <HotelBookingDetailsModal
          showBookingDetailsModal={!!selectedBookingId}
          onCloseBookingDetailsModal={handleCloseBookingDetailsModal}
          bookingDetailsData={bookingDetailsData}
        />
      )}
    </Fragment>
  );
};

export default ReservationListAdmin;
