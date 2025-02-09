import React, { Fragment, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../../shared/components/Pagetitle';
import { CustomTable } from '../../../../shared/components/table/CustomTable';

import {
  DownloadAction,
  EditAction,
  TableCellLargeText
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
import { OverlayTrigger, Table, Tooltip } from 'react-bootstrap';
import { pluralizeText } from '../../../../utilities/pluralizeText';

// Map each booking status to a specific color class
const BOOKING_STATUS_COLOR = {
  Paid: 'badge rounded-pill bg-success',
  Unpaid: 'badge rounded-pill bg-warning',
  Failed: 'badge rounded-pill bg-secondary',
  Cancelled: 'badge rounded-pill bg-danger',
  'Cancel Requested': 'badge rounded-pill bg-info',
  Refunded: 'badge rounded-pill bg-primary'
};

const rooms = [
  {
    name: 'Master Suite',
    noOfRooms: 2,
    maximumOccupancy: 4
  },
  {
    name: 'Sea view',
    noOfRooms: 1,
    maximumOccupancy: 2
  },
  {
    name: 'Hill view',
    noOfRooms: 1,
    maximumOccupancy: 1
  },
  {
    name: 'Master Suite Master Suite',
    noOfRooms: 2,
    maximumOccupancy: 4
  }
];

const ReservationListAdmin = () => {
  const [bookingData, setBookingData] = useState(null);
  const [editDataId, setEditDataId] = useState(null);
  const [editData, setEditData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const { page, size, setPagination } = useUrlPagination();
  const { state } = useLocation();
  const [searchCriteria, setSearchCriteria] = useState(null);

  const [isDateSelected, setIsDateSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(null);
  const [inquiryDateSelected, setInquiryDateSelected] = useState(null);
  const [SearchValues, setSearchValues] = useState(null);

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

  const bookingListAction = (row) => {
    const { bookingStatus } = row.original;

    return (
      <div className="d-flex gap-1 justify-content-start">
        {bookingStatus && String(bookingStatus)?.toLowerCase() == 'paid' && (
          <DownloadAction
            label="Download invoice"
            onCLick={() => handleDownloadInvoice(row.original.id)}
            disabled={bookingInvoiceMutateLoading}
          />
        )}
        <EditAction onCLick={() => EditRoomRate(row.original)} />
        {bookingStatus === 'Cancel Requested' && (
          <CancelActionComponent data={row.original} />
        )}
        {(row.original.isCustomerEmailFailed === true ||
          row.original.isSupplierEmailFailed === true) && (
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
                overlay={<Tooltip placement="top">Hotel Reference</Tooltip>}>
                <p className="m-0 lh-base text-muted">{hotelReference}</p>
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
      key: 'checkInOutDate',
      header: () => <span>Check-In/Out</span>,
      cell: (props) => {
        const {
          checkInDate = null,
          checkOutDate = null,
          noOfNights = null
        } = props.row.original;

        return (
          <ul className="dot-separated-list">
            {checkInDate && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip placement="top">Check in date</Tooltip>}>
                <li className="dot-separated-list-item">
                  <time dateTime={checkInDate}>
                    {dateFormatterWithShortMonth(checkInDate)}
                  </time>
                </li>
              </OverlayTrigger>
            )}

            {checkOutDate && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip placement="top">Check out date</Tooltip>}>
                <li className="dot-separated-list-item">
                  <time dateTime={checkOutDate}>
                    {dateFormatterWithShortMonth(checkOutDate)}
                  </time>
                </li>
              </OverlayTrigger>
            )}

            {noOfNights && (
              <li className="dot-separated-list-item">
                {noOfNights}{' '}
                {pluralizeText({ baseText: 'Night', listSize: noOfNights })}
              </li>
            )}
          </ul>
        );
      }
    },
    {
      key: 'propertyInfo',
      header: () => <span>Property Info</span>,
      cell: (props) => {
        const { propertyName = null, location = null } = props.row.original;

        return (
          <div>
            {propertyName && <p className="m-0 lh-base">{propertyName}</p>}

            {/* TODO: Need to check api response  */}
            {location && (
              <address className="text-muted fs-12">{location}</address>
            )}
          </div>
        );
      },
      size: 200
    },
    // TODO: Need to work for roomInfo
    {
      key: 'roomInfo',
      header: () => <span>Room Info</span>,
      cell: (props) => {
        return (
          <>
            {/* TODO: Need to update hardcode data source  */}
            {rooms && Array.isArray(rooms) && (
              <ol className="reservation-room-list">
                {rooms.map((room, index) => (
                  <li className="reservation-room-list-item" key={index}>
                    <p className="room-name">
                      {room?.name} (
                      <OverlayTrigger
                        placement="top"
                        overlay={
                          <Tooltip placement="top">Number of room</Tooltip>
                        }>
                        <span>{room?.noOfRooms}</span>
                      </OverlayTrigger>
                      )
                    </p>
                    <p className="room-max-occupancy text-muted">
                      Maximum occupancy: {room.maximumOccupancy}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </>
        );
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
    // TODO:  Need to update price info
    {
      key: 'priceInfo',
      header: () => <span>Price Info</span>,
      cell: (props) => {
        const { totalPaid = null } = props.row.original;

        const refundedAmount = 200;

        return (
          <div className="price-info">
            <Table bordered>
              <tbody>
                <tr>
                  <td>Paid</td>
                  <td>{totalPaid}</td>
                </tr>
                <tr>
                  <td>Refunded</td>
                  <td>{refundedAmount}</td>
                </tr>
                <tr>
                  <td>Cancelled</td>
                  <td>N/A</td>
                </tr>
              </tbody>
            </Table>
          </div>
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

  const handleCloseModal = () => {
    setShowModal(false);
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

  console.log({ bookingData });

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
    </Fragment>
  );
};

export default ReservationListAdmin;
