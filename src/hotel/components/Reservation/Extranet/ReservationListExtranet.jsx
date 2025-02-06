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

// Map each booking status to a specific color class
const BOOKING_STATUS_COLOR = {
  Paid: 'badge rounded-pill bg-success',
  Unpaid: 'badge rounded-pill bg-warning',
  Failed: 'badge rounded-pill bg-secondary',
  Cancelled: 'badge rounded-pill bg-danger',
  'Cancel Requested': 'badge rounded-pill bg-info',
  Refunded: 'badge rounded-pill bg-primary'
};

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
  const [bookingId, setBookingId] = useState(null);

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
  const { mutate: bookingInvoiceMutate } = usePostFileMutation(
    `/bookings/${bookingId}/invoice`,
    {
      enabled: !!bookingId
    }
  );

  //download pdf file handler
  const invoiceDownloadHandler = (bookingId) => {
    if (!bookingId) return null;

    setBookingId(bookingId);

    bookingInvoiceMutate();
  };

  const bookingListAction = (row) => {
    const { bookingStatus } = row.original;

    return (
      <div className="d-flex gap-1 justify-content-start">
        {bookingStatus && String(bookingStatus)?.toLowerCase() == 'paid' && (
          <DownloadAction
            label="Download invoice"
            onCLick={() => invoiceDownloadHandler(row.original.id)}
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
      key: 'bookingNumber',
      header: () => <span>Reservation Number</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'hotelReference',
      header: () => <span>Hotel Reference</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'bookingDate',
      header: () => <span>Reservation Date</span>,
      cell: (props) => {
        const reservationDate = dateFormatterWithShortMonth(props.getValue());
        return <TableCellLargeText cellValue={reservationDate} />;
      }
    },
    {
      key: 'customerInfo',
      header: () => <span>Customer Info</span>,
      cell: (props) => {
        const customerName = props.row.original.customerName;
        const customerContact = props.row.original.customerContact;
        return (
          <TableCellLargeText
            cellValue={
              <>
                {customerName} <br />
                <span className="text-muted fs-12">{customerContact}</span>
              </>
            }
          />
        );
      }
    },
    {
      key: 'checkInOutDate',
      header: () => <span>Check-In/Out</span>,
      cell: (props) => {
        const checkInDate = dateFormatterWithShortMonth(
          props.row.original.checkInDate
        );
        const checkOutDate = dateFormatterWithShortMonth(
          props.row.original.checkOutDate
        );
        const checkInOutDate = (
          <>
            {checkInDate} <br />
            {checkOutDate}
          </>
        );
        return <TableCellLargeText cellValue={checkInOutDate} />;
      }
    },
    {
      key: 'propertyInfo',
      header: () => <span>Property Info</span>,
      cell: (props) => {
        const propertyName = props.row.original.propertyName;
        const location = props.row.original.location;
        return (
          <TableCellLargeText
            cellValue={
              <>
                {propertyName}
                <br />
                <span className="text-muted fs-12">{location}</span>
              </>
            }
          />
        );
      }
    },
    {
      key: 'noOfRooms',
      header: () => <span>Number of Room(s)</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'noOfNights',
      header: () => <span>Night(s)</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'totalPaid',
      header: () => <span>Paid Amount</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    {
      key: 'noOfGuest',
      header: () => <span>No. of Guest</span>,
      cell: (props) => {
        const noOfAdult = props.row.original.noOfAdult;
        const noOfChild = props.row.original.noOfChild;
        return (
          <TableCellLargeText
            cellValue={
              <>
                {formatAdultCount(noOfAdult)}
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
