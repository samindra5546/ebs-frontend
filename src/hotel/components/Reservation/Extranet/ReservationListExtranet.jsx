import React, { Fragment, useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useLocation } from 'react-router-dom'; 
import { useGetQuery } from '../../../../shared/api/Mutations';
import { useHotelQuery,useSearch } from '../../../api/hotelQueryClient';

import PageTitle from '../../../../shared/components/Pagetitle';
import { CustomTable } from '../../Common/TableComponents/CustomTable';
import {
  EditAction,
  TableCellLargeText
} from '../../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomDatePicker,
  CustomInput
} from '../../../../shared/hook-form-components';
import useHookForm from '../../../../shared/hooks/useHookForm';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import useUrlPagination from '../../../../shared/hooks/useUrlPagination';
import {
  dateFormatter,
  dateFormatterWithShortMonth
} from '../../../../shared/utils/dateFormatter';
import { CancelActionComponent } from './CancelActionComponent';
import { EmailActionComponent } from './EmailActionComponent';

import { yupResolver } from '@hookform/resolvers/yup';
import { validationSchema } from './ReservationValidation';
import { ReservationModal } from './ReservationModal';
import { formatChildCount } from '../../../../utilities/formatChildCount';
import { formatAdultCount } from '../../../../utilities/formatAdultCount';
import FormLabel from '../../../../shared/components/FormLabel';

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

  const SearchValues = {
    bookingNumber: null,
    customerName: null,
    customerPhone: null,
    propertyId: [],
    bookingStatus: [],
    isAdvancedSearch: false,
    fromDate: null,
    toDate: null,
    countryId: null,
    cityId: null,
    stateId: null,
    dateType: null,
    pageNumber: page,
    pageSize: size
  };

  const {
    handleSubmit: handleSearchSubmit,
    control: searchControl,
    reset,
    setValue
  } = useHookForm({
    defaultValues: SearchValues,
    resolver: yupResolver(validationSchema)
  });

  const [countryId, stateId, dateType, fromDate] = useWatch({
    control: searchControl,
    name: ['countryId', 'stateId', 'dateType', 'fromDate']
  });
 
  const { data: bookingStatusDropdown } = useHotelQuery(
    ['bookingStatusDropdown'],
    location.pathname === '/admin-hotel-reservation-list'
      ? '/bookings/statuses'
      : '/bookings/statuses'
  );

  
  const { data: propertyNameDropDown } = useGetQuery(
    ['propertyNameDropDown'],
    `/booking/propertyName/dropDown`
  );


  const { data: countriesData } = useHotelQuery(
    ['country'],
    '/countries'
  );


  const { data: divisionsData } = useHotelQuery(
    ['divisions', countryId?.id],
    '/countries/' + (countryId?.id) + '/states',
    {
      enabled: !!countryId?.id
    },
    {
      countryId: countryId?.id
    }
  );

  const { data: citiesData } = useHotelQuery(
    ['cities', countryId?.id, stateId?.id],
    '/countries/' + (countryId?.id) + '/states/' + (stateId?.id) + '/cities',
    {
      enabled: !!countryId?.id && !!stateId?.id
    },
    {
      countryId: countryId?.id,
      stateId: stateId?.id
    }
  );

  const bookingListAction = (row) => {
    const { bookingStatus } = row.original;

    return (
      <div className="d-flex gap-1 justify-content-start">
        <EditAction onCLick={() => EditRoomRate(row.original)} />
        {bookingStatus === 'Cancel Requested' && (
          <CancelActionComponent data={row.original} refetch={refetch} />
        )}
        {(row.original.isCustomerEmailFailed === true || row.original.isSupplierEmailFailed === true) && (
          <EmailActionComponent data={row.original} refetch={refetch} />
        )}
      </div>
    );
  };


  const endpoint =
    location.pathname === '/admin-hotel-reservation-list'
      ? '/bookings/search?includeProperties='
      : '/bookings/search?includeProperties=';


  const { 
    data: searchData,
    isLoading: searchLoading,
    refetch
  } = useSearch(
    {
      queryKey: ['searchData', searchCriteria, page, size],
      apiEndPoint: endpoint + (searchCriteria || page!=1 ? 'false' : 'true'),
      payload: searchCriteria
        ? { ...searchCriteria, pageNumber: page, pageSize: size}
        : { ...SearchValues, pageNumber: page, pageSize: size },
      options: {
        onSuccess: (res) => {
          const { content, ...rest } = res.page;
          setBookingData({content:content, ...res.properties?.length>0?{ properties:res.properties} : {properties:bookingData.properties}});
          setPagination(rest);
        },
      }
    },
    { pageNumber: page, pageSize: size, status: true }
  );




  useEffect(() => {
    if (searchCriteria) {
   //   refetch();
    }
  }, [page, size, searchCriteria]);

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
      propertyId,
      bookingStatus,
      fromDate,
      toDate,
      countryId,
      cityId,
      stateId,
      dateType
    } = formDataSearch;

    const newSearchCriteria = {
      bookingNumber: bookingNumber,
      customerName: customerName,
      customerPhone: customerPhone,
      propertyId: propertyId ? propertyId.map((item) => item?.id) : [],
      bookingStatus: bookingStatus ? bookingStatus.map((item) => item?.id) : [],
      isAdvancedSearch: true,
      countryId: countryId ? countryId.id : null,
      cityId: cityId ? cityId.id : null,
      stateId: stateId ? stateId.id : null,
      dateType: dateType,
      fromDate: fromDate,
      toDate: toDate === null ? fromDate : toDate,
      pageNumber: 1,
      pageSize: size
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

  useEffect(() => {
    if (state?.id && propertyNameDropDown) {
      setValue('propertyId', [
        propertyNameDropDown?.find((property) => property?.id === state?.id)
      ]);
      handleSearchSubmit(onSubmitSearch)();
    }
  }, [state?.id, propertyNameDropDown]);


  function FilterInputs({ control, reset, onSubmit }) {
    return (
      <form
        className="form-validation"
        onSubmit={handleSearchSubmit(onSubmitSearch)}>

        <div className="row">
          <div className="col-xl-3 mb-3">
            <CustomInput
              control={searchControl}
              name="bookingNumber"
              type="text"
              label="Reservation Number"
              placeholder="Enter Reservation Number"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-3 mb-3">
            <CustomAdvanceSelect
              control={searchControl}
              name="bookingStatus"
              isMultiSelect={true}
              options={bookingStatusDropdown}
              placeholder="Select Reservation Status"
              inlineLabel={false}
              label="Reservation Status"
            />

          </div>
          <div className="col-xl-3 mb-3">
            <CustomInput
              control={searchControl}
              name="customerName"
              type="text"
              label="Customer Name"
              placeholder="Enter Customer Name"
              inlineLabel={false}
            />

          </div>
          <div className="col-xl-3 mb-3">
            <CustomInput
              control={searchControl}
              name="customerPhone"
              type="text"
              label="Customer Contact No"
              placeholder="Enter Customer Contact No"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-3 mb-3">
            <CustomAdvanceSelect
              control={searchControl}
              name="countryId"
              options={countriesData}
              placeholder="Select Country"
              label="Country"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-3 mb-3">
            <CustomAdvanceSelect
              control={searchControl}
              name="stateId"
              options={divisionsData}
              placeholder="Select Division/State/Province"
              label="Division/State/Province"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-3 mb-3">
            <CustomAdvanceSelect
              control={searchControl}
              name="cityId"
              options={citiesData}
              placeholder="Select District/City"
              label="District/City"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-3 mb-3">
            <CustomAdvanceSelect
              control={searchControl}
              name="propertyId"
              isMultiSelect={true}
              options={bookingData?.properties}
              placeholder="Select Property Name"
              label="Property Name"
              inlineLabel={false}
            />
          </div>
          <div className="col-xl-7 mb-7">
            <CustomCheck
              name="dateType"
              type="radio"
              radioGap={4}
              label="Date Range"
              control={searchControl}
              isSingleSelect={true}
              options={[
                { label: 'Reservation date', value: 1 },
                { label: 'Check In', value: 2 },
                { label: 'Check Out', value: 3 }
              ]}
            />
          </div>



          <div className="col-lg-6">
            <div className="row ">
              <div className="col-lg-6"  style={{zIndex:9}} >
                <FormLabel title="From Date" />
                <CustomDatePicker
                  control={searchControl}
                  name="fromDate"
                  type="date"
                  hideLabel
                />
              </div>
              <div className="col-lg-6" style={{zIndex:9}} >
                <FormLabel title="To Date" />
                <CustomDatePicker
                  control={searchControl}
                  name="toDate"
                  type="date"
                  hideLabel
                />
              </div>
            </div>
          </div>

          <div className="form-group mb-3 mt-3 row gap-2">
            <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2">
              <button type="submit" className="btn btn-primary px-3">
                Filter
              </button>
              <button
                type="reset"
                className="btn btn-danger px-3"
                onClick={() => {
                  reset?.();
                  onSubmit?.();
                }}>
                Reset
              </button>
            </div>
          </div>
        </div>
      </form>
    );
  }


  return (
    <Fragment>
      <PageTitle
        activeMenu={'Reservation List'}
        motherMenu="Hotel Service"
        pageContent={'Reservation List : Reservation'}
      />
      <CustomTable
        columns={columnData}
        data={bookingData?.content || []}
        isLoading={searchLoading}
        title="Reservation List"
        filterProps={{
          child: (
            <FilterInputs
              control={searchControl}
              reset={reset}
            />
          ),

        }}
        serverPagination
      />

      {showModal && (
        <ReservationModal
          showModal={showModal}
          handleCloseModal={handleCloseModal}
          editData={editData}
          setShowModal={setShowModal}
          editDataId={editDataId}
          setEditDataId={setEditDataId}
          refetch={refetch}
        />
      )}
    </Fragment>
  );
};

export default ReservationListAdmin;
